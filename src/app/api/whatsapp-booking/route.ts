import { NextRequest, NextResponse } from "next/server";
import { isValidBOPhone, nationalBO, toIntlBO } from "@/lib/phone";
import { bookingConfirmToClient, waLink } from "@/lib/whatsapp";

/**
 * POST /api/whatsapp-booking
 * Body: { to, clientName, serviceName, price?, date, time, address? }
 *
 * Confirmación automática de reserva al WhatsApp del CLIENTE (+591),
 * con nombre, servicio, fecha, hora y dirección prellenados.
 * - Si hay proveedor configurado (WHATSAPP_TOKEN + WHATSAPP_PHONE_ID),
 *   intenta el envío automático por Meta WhatsApp Cloud API (producción).
 * - Siempre devuelve `waLink` para el disparo directo en el navegador.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const to = nationalBO(body.to ?? "");
    if (!isValidBOPhone(to)) {
      return NextResponse.json({ ok: false, error: "Celular del cliente no válido" }, { status: 400 });
    }
    const { clientName, serviceName, date, time } = body;
    if (!clientName || !serviceName || !date || !time) {
      return NextResponse.json({ ok: false, error: "Faltan datos de la cita" }, { status: 400 });
    }

    const message = bookingConfirmToClient({
      clientName: String(clientName),
      serviceName: String(serviceName),
      date: String(date),
      time: String(time),
      address: body.address ? String(body.address) : undefined,
    });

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
            to: toIntlBO(to),
            type: "text",
            text: { body: message },
          }),
        });
        autoSent = res.ok;
      } catch {
        autoSent = false;
      }
    }

    console.log("[whatsapp-booking]", { to: toIntlBO(to), autoSent });

    return NextResponse.json({
      ok: true,
      data: {
        to: toIntlBO(to),
        waLink: waLink(toIntlBO(to), message),
        autoSent,
      },
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
