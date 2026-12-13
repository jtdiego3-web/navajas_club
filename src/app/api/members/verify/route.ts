import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cutRequests, memberOtps, members, visits } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { isValidBOPhone, nationalBO } from "@/lib/phone";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = nationalBO(body.phone ?? "");
    const code = String(body.code ?? "").trim();

    if (!isValidBOPhone(phone) || code.length !== 4) {
      return NextResponse.json({ ok: false, error: "Teléfono o código no válido" }, { status: 400 });
    }

    const rows = await db
      .select()
      .from(memberOtps)
      .where(and(eq(memberOtps.phone, phone), eq(memberOtps.code, code)))
      .orderBy(desc(memberOtps.createdAt))
      .limit(1);
    if (rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Código incorrecto" }, { status: 401 });
    }
    if (new Date(rows[0].expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "Código caducado. Solicita uno nuevo." }, { status: 401 });
    }

    let [member] = await db.select().from(members).where(eq(members.phone, phone));
    if (!member) {
      [member] = await db.insert(members).values({ phone, name: "" }).returning();
    }

    const history = await db
      .select()
      .from(visits)
      .where(eq(visits.memberPhone, phone))
      .orderBy(desc(visits.date), desc(visits.id))
      .limit(50);

    const pending = await db
      .select()
      .from(cutRequests)
      .where(and(eq(cutRequests.memberPhone, phone), eq(cutRequests.status, "pending")))
      .orderBy(desc(cutRequests.createdAt))
      .limit(1);

    return NextResponse.json({
      ok: true,
      data: {
        member,
        visits: history.map((v) => ({ ...v, createdAt: v.createdAt?.toISOString() })),
        progress: {
          stamps: member.stamps,
          needed: 8,
          remaining: Math.max(0, 8 - (member.stamps ?? 0)),
          freeCut: member.freeCutAvailable,
        },
        pendingRequest: pending[0]
          ? { ...pending[0], createdAt: pending[0].createdAt?.toISOString() }
          : null,
      },
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
