import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { memberOtps, members } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isValidBOPhone, nationalBO, toIntlBO } from "@/lib/phone";
import { otpMessage, waLink } from "@/lib/whatsapp";

/**
 * POST /api/whatsapp-otp
 * Body: { phone, name? }  (celular de Bolivia, 8 dígitos)
 *
 * Genera un código único de 4 dígitos, lo guarda con vigencia de 10 minutos
 * y ejecuta el disparo del mensaje de WhatsApp con el código al número registrado:
 *  - Si hay proveedor configurado (WHATSAPP_TOKEN + WHATSAPP_PHONE_ID),
 *    intenta el envío automático por Meta WhatsApp Cloud API.
 *  - Siempre devuelve `waLink`: enlace directo que abre WhatsApp con el
 *    mensaje del código listo, como canal de entrega inmediato.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = nationalBO(body.phone ?? "");
    if (!isValidBOPhone(phone)) {
      return NextResponse.json(
        { ok: false, error: "Ingresa un celular válido de Bolivia (8 dígitos)." },
        { status: 400 }
      );
    }

    const code = String(Math.floor(1000 + Math.random() * 9000));
    const name = String(body.name ?? "").trim();

    // Crear o actualizar miembro
    const found = await db.select().from(members).where(eq(members.phone, phone));
    let memberName = name;
    if (found.length === 0) {
      await db.insert(members).values({ phone, name });
    } else {
      memberName = found[0].name || name;
      if (name && !found[0].name) {
        await db.update(members).set({ name }).where(eq(members.phone, phone));
      }
    }

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await db.insert(memberOtps).values({ phone, code, expiresAt });

    const message = otpMessage({ code, name: memberName || undefined });

    // Envío automático por proveedor (si está configurado)
    let autoSent = false;
    const token = process.env.WHATSAPP_TOKEN;
    const phoneId = process.env.WHATSAPP_PHONE_ID;
    if (token && phoneId) {
      try {
        const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: toIntlBO(phone),
            type: "text",
            text: { body: message },
          }),
        });
        autoSent = res.ok;
      } catch {
        autoSent = false;
      }
    }

    console.log("[whatsapp-otp]", { to: toIntlBO(phone), autoSent });

    return NextResponse.json({
      ok: true,
      data: {
        phone,
        waLink: waLink(toIntlBO(phone), message),
        autoSent,
        expiresInSec: 600,
      },
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
