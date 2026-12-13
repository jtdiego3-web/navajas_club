import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  bookings,
  businessHours,
  closedDates,
  cutRequests,
  memberOtps,
  members,
  services,
  siteImages,
  visits,
  shopSettings,
} from "@/db/schema";
import {
  DEFAULT_GALLERY,
  DEFAULT_HERO,
  DEFAULT_HOURS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "@/lib/constants";

/**
 * Restaura la configuración base de la barbería:
 * catálogo de servicios (Bs), portada, galería, horarios y ajustes.
 * NO crea reservas, miembros ni visitas: el sistema inicia limpio
 * y solo trabaja con datos reales.
 */
export async function GET() {
  return POST();
}

export async function POST() {
  try {
    await db.delete(cutRequests);
    await db.delete(memberOtps);
    await db.delete(visits);
    await db.delete(bookings);
    await db.delete(members);
    await db.delete(closedDates);
    await db.delete(businessHours);
    await db.delete(siteImages);
    await db.delete(services);
    await db.delete(shopSettings);

    for (let i = 0; i < DEFAULT_SERVICES.length; i++) {
      const s = DEFAULT_SERVICES[i];
      await db.insert(services).values({
        name: s.name,
        description: s.description,
        price: String(s.price),
        durationMin: s.durationMin,
        active: s.active,
        sortOrder: s.sortOrder,
        icon: s.icon,
      });
    }

    await db.insert(siteImages).values({
      slot: "hero",
      url: DEFAULT_HERO,
      caption: "Portada principal",
      sortOrder: 0,
    });
    await db.insert(siteImages).values({
      slot: "logo",
      url: "/logo-navajas.png",
      caption: "Logo de la barbería",
      sortOrder: 0,
    });
    for (let i = 0; i < DEFAULT_GALLERY.length; i++) {
      await db.insert(siteImages).values({
        slot: "gallery",
        url: DEFAULT_GALLERY[i].url,
        caption: DEFAULT_GALLERY[i].caption,
        sortOrder: i,
      });
    }

    for (const h of DEFAULT_HOURS) {
      await db.insert(businessHours).values(h);
    }

    const entries = Object.entries(DEFAULT_SETTINGS) as [string, string][];
    for (const [key, value] of entries) {
      await db.insert(shopSettings).values({ key, value: String(value ?? "") });
    }

    return NextResponse.json({ ok: true, message: "Configuración base restaurada (sin datos ficticios)" });
  } catch (e: unknown) {
    console.error("seed error", e);
    const msg = e instanceof Error ? e.message : "Error seed";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
