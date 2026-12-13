import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cutRequests, members, visits } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { isValidBOPhone, nationalBO } from "@/lib/phone";

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * GET /api/members/cut-requests?status=pending|all
 * Bandeja del administrador con las solicitudes de corte de los miembros.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") ?? "pending";
    const rows =
      status === "all"
        ? await db.select().from(cutRequests).orderBy(desc(cutRequests.createdAt)).limit(200)
        : await db
            .select()
            .from(cutRequests)
            .where(eq(cutRequests.status, status))
            .orderBy(desc(cutRequests.createdAt))
            .limit(200);
    return NextResponse.json({
      ok: true,
      data: rows.map((r) => ({ ...r, createdAt: r.createdAt?.toISOString() })),
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

/**
 * POST /api/members/cut-requests { phone, serviceName? }
 * El miembro registra su corte. NO suma de inmediato:
 * queda "pending" hasta que el administrador lo aprueba.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = nationalBO(body.phone ?? "");
    if (!isValidBOPhone(phone)) {
      return NextResponse.json({ ok: false, error: "Celular no válido" }, { status: 400 });
    }

    const [member] = await db.select().from(members).where(eq(members.phone, phone));
    if (!member) {
      return NextResponse.json({ ok: false, error: "Regístrate primero en el club" }, { status: 404 });
    }

    const existing = await db
      .select()
      .from(cutRequests)
      .where(and(eq(cutRequests.memberPhone, phone), eq(cutRequests.status, "pending")))
      .limit(1);
    if (existing.length > 0) {
      return NextResponse.json(
        { ok: false, error: "Ya tienes un corte pendiente de aprobación." },
        { status: 409 }
      );
    }

    const [row] = await db
      .insert(cutRequests)
      .values({
        memberId: member.id,
        memberPhone: phone,
        memberName: member.name || "",
        serviceName: String(body.serviceName ?? "Corte").slice(0, 80),
        date: todayISO(),
        status: "pending",
      })
      .returning();

    return NextResponse.json({ ok: true, data: { ...row, createdAt: row.createdAt?.toISOString() } });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

/**
 * PATCH /api/members/cut-requests { id, action: "approve" | "reject" }
 * Solo el administrador. Al aprobar: +1 sello e historial del miembro.
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action } = body;
    if (!id || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ ok: false, error: "Parámetros no válidos" }, { status: 400 });
    }

    const [request] = await db.select().from(cutRequests).where(eq(cutRequests.id, Number(id)));
    if (!request) return NextResponse.json({ ok: false, error: "Solicitud no encontrada" }, { status: 404 });
    if (request.status !== "pending") {
      return NextResponse.json({ ok: false, error: "Esta solicitud ya fue decidida" }, { status: 400 });
    }

    if (action === "reject") {
      const [updated] = await db
        .update(cutRequests)
        .set({ status: "rejected" })
        .where(eq(cutRequests.id, Number(id)))
        .returning();
      return NextResponse.json({ ok: true, data: updated, member: null });
    }

    // Aprobar: acreditar el corte en la tarjeta 8+1
    const [updated] = await db
      .update(cutRequests)
      .set({ status: "approved" })
      .where(eq(cutRequests.id, Number(id)))
      .returning();

    let [member] = await db.select().from(members).where(eq(members.phone, request.memberPhone));
    if (!member) {
      [member] = await db
        .insert(members)
        .values({ phone: request.memberPhone, name: request.memberName || "" })
        .returning();
    }

    let newStamps = (member.stamps ?? 0) + 1;
    let freeCut = member.freeCutAvailable;
    if (newStamps >= 8) {
      freeCut = true;
      newStamps = 8;
    }
    const [m2] = await db
      .update(members)
      .set({ stamps: newStamps, totalCuts: (member.totalCuts ?? 0) + 1, freeCutAvailable: freeCut })
      .where(eq(members.id, member.id))
      .returning();

    await db.insert(visits).values({
      memberId: member.id,
      memberPhone: member.phone,
      date: request.date,
      time: "",
      serviceName: request.serviceName || "Corte",
      status: "completed",
    });

    return NextResponse.json({ ok: true, data: updated, member: m2 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
