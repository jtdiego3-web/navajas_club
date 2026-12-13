export const SHOP = {
  name: "Navaja's Club",
  tagline: "Tradición y estilo desde el primer corte",
  address: "Av. Humboldt 1231, Edificio Humboldt (Cochabamba, Bolivia)",
  phoneAdmin: "59170012345", // WhatsApp del administrador (Bolivia, con código país, sin +). Editable en el panel.
  phoneDisplay: "+591 7001 2345",
  email: "hola@navajasclub.bo",
  mapsUrl: "https://maps.app.goo.gl/6faVf6xhc3vKWSEX7",
  instagram: "https://www.instagram.com/navajas_club25/",
  instagramHandle: "@navajas_club25",
};

// Acceso al Panel de Administración (NO mostrar en la interfaz de login)
export const ADMIN_AUTH = {
  user: "Luchito",
  pass: "wilsterman@2027",
};

export type WeekdayKey = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const WEEKDAY_NAMES: Record<number, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};
export const WEEKDAY_SHORT: Record<number, string> = {
  0: "Dom",
  1: "Lun",
  2: "Mar",
  3: "Mié",
  4: "Jue",
  5: "Vie",
  6: "Sáb",
};

export interface ServiceDTO {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMin: number;
  active: boolean;
  sortOrder: number;
  icon: string;
}

export interface SiteImageDTO {
  id: number;
  slot: "hero" | "gallery";
  url: string;
  caption: string;
  sortOrder: number;
}

export interface BusinessHourDTO {
  id: number;
  weekday: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface BookingDTO {
  id: number;
  serviceId: number | null;
  serviceName: string;
  price: number;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes: string;
  createdAt: string;
}

export interface MemberDTO {
  id: number;
  phone: string;
  name: string;
  stamps: number;
  totalCuts: number;
  freeCutAvailable: boolean;
  freeCutRedeemed: number;
}

export interface VisitDTO {
  id: number;
  memberId: number;
  memberPhone: string;
  date: string;
  time: string;
  serviceName: string;
  status: string;
  bookingId: number | null;
  createdAt: string;
}

// ---------- Seed por defecto (localStorage + DB) ----------
export const DEFAULT_SERVICES: Omit<ServiceDTO, "id">[] = [
  {
    name: "Corte de Cabello",
    description: "Tijera y máquina, perfilado detallado y acabado con toalla caliente.",
    price: 50,
    durationMin: 30,
    active: true,
    sortOrder: 0,
    icon: "scissors",
  },
  {
    name: "Degradado / Fade",
    description: "Fade quirúrgico (low, mid o high), contornos definidos y styling final.",
    price: 60,
    durationMin: 35,
    active: true,
    sortOrder: 1,
    icon: "zap",
  },
  {
    name: "Combo Corte + Barba",
    description: "El ritual completo Navaja's: corte, arreglo de barba y perfilado.",
    price: 90,
    durationMin: 55,
    active: true,
    sortOrder: 2,
    icon: "crown",
  },
  {
    name: "Arreglo de Barba",
    description: "Diseño, perfilado y acondicionado con aceites esenciales.",
    price: 30,
    durationMin: 20,
    active: true,
    sortOrder: 3,
    icon: "brush",
  },
];

export const DEFAULT_HERO =
  "https://images.pexels.com/photos/18090355/pexels-photo-18090355.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";

export const DEFAULT_GALLERY: { url: string; caption: string }[] = [
  {
    url: "https://images.pexels.com/photos/4625626/pexels-photo-4625626.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    caption: "Fade de precisión",
  },
  {
    url: "https://images.pexels.com/photos/13138476/pexels-photo-13138476.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    caption: "Nuestro espacio de atención",
  },
  {
    url: "https://images.pexels.com/photos/12464841/pexels-photo-12464841.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    caption: "Acabado de precisión",
  },
  {
    url: "https://images.pexels.com/photos/4969838/pexels-photo-4969838.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    caption: "Salón principal",
  },
  {
    url: "https://images.pexels.com/photos/18503633/pexels-photo-18503633.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    caption: "Detalle de contornos",
  },
  {
    url: "https://images.pexels.com/photos/20785318/pexels-photo-20785318.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    caption: "Rincón vintage del club",
  },
];

export const DEFAULT_HOURS: { weekday: number; isOpen: boolean; openTime: string; closeTime: string }[] = [
  { weekday: 0, isOpen: false, openTime: "10:00", closeTime: "14:00" },
  { weekday: 1, isOpen: true, openTime: "10:00", closeTime: "20:00" },
  { weekday: 2, isOpen: true, openTime: "10:00", closeTime: "20:00" },
  { weekday: 3, isOpen: true, openTime: "10:00", closeTime: "20:00" },
  { weekday: 4, isOpen: true, openTime: "10:00", closeTime: "20:00" },
  { weekday: 5, isOpen: true, openTime: "10:00", closeTime: "21:00" },
  { weekday: 6, isOpen: true, openTime: "10:00", closeTime: "15:00" },
];

export function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function formatPrice(n: number): string {
  return `Bs ${Number(n).toFixed(0)}`;
}

export function formatDateES(iso: string): string {
  // iso YYYY-MM-DD
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

export function weekdayOfISO(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

// Genera franjas cada X min entre apertura y cierre
export function buildSlots(openTime: string, closeTime: string, stepMin = 30): string[] {
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const start = toMin(openTime);
  const end = toMin(closeTime);
  const slots: string[] = [];
  for (let t = start; t + stepMin <= end + 1; t += stepMin) {
    // la última cita debe empezar al menos 30 min antes del cierre
    if (t + stepMin > end && t !== end) {
      // permitir última hora exacta si cuadra
    }
    if (t >= end) break;
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
  }
  return slots;
}

// ---------- Contenido público editable (CMS) ----------
// Valores por defecto de la Home. El administrador puede modificarlos
// desde el panel (pestaña Contenido/Contacto) sin alterar el diseño.
export interface PublicSettings {
  hero_kicker: string;
  hero_title_a: string;
  hero_title_b: string;
  hero_subtitle: string;
  marquee: string;
  services_title: string;
  services_sub: string;
  club_banner_title: string;
  club_banner_sub: string;
  gallery_title: string;
  gallery_sub: string;
  booking_title: string;
  booking_sub: string;
  location_title: string;
  location_sub: string;
  location_note: string;
  footer_about: string;
  address: string;
  maps_url: string;
  instagram_url: string;
  instagram_handle: string;
  admin_phone: string;
  phone_display: string;
  email: string;
  hero_title: string;
}

export const DEFAULT_SETTINGS: PublicSettings = {
  hero_kicker: "Barbería · Av. Humboldt",
  hero_title_a: "El club donde el",
  hero_title_b: "estilo es tradición",
  hero_subtitle:
    "Cortes de precisión, degradados quirúrgicos y arreglo de barba con toalla caliente. Reserva en 30 segundos y acumula sellos 8+1.",
  marquee: "Corte de cabello, Degradado, Combo corte + barba, Barba, Toalla caliente, Club 8+1",
  services_title: "Servicios y Precios",
  services_sub:
    "Precios claros en bolivianos, sin sorpresas. Todo servicio incluye diagnóstico de estilo, acabado y styling final.",
  club_banner_title: "Club 8+1: cada 8 cortes, el siguiente es gratis",
  club_banner_sub: "Sin tarjetas que perder. Tu número de WhatsApp es tu tarjeta de sellos.",
  gallery_title: "Galería",
  gallery_sub: "Nuestros cortes, la estética de nuestro espacio y la atención personalizada del club.",
  booking_title: "Pide tu cita en 3 pasos",
  booking_sub:
    "Elige servicio, fecha y hora. Recibirás el .ics para tu calendario y confirmación por WhatsApp.",
  location_title: "Horarios y Ubicación",
  location_sub: "Horario actualizado en tiempo real desde la gestión de la barbería.",
  location_note: "Edificio Humboldt · Fácil acceso y estacionamiento cercano",
  footer_about:
    "Barbería clásica con alma moderna. Tijera, navaja y toalla caliente. Únete al club y cada 8 cortes, el 9º es gratis.",
  address: "Av. Humboldt 1231, Edificio Humboldt (Cochabamba, Bolivia)",
  maps_url: "https://maps.app.goo.gl/6faVf6xhc3vKWSEX7",
  instagram_url: "https://www.instagram.com/navajas_club25/",
  instagram_handle: "@navajas_club25",
  admin_phone: "59170012345",
  phone_display: "+591 7001 2345",
  email: "hola@navajasclub.bo",
  hero_title: "El club donde el estilo es tradición",
};

/** Mezcla los ajustes guardados en la DB con los valores por defecto. */
export function mergeSettings(db: Record<string, string> | null | undefined): PublicSettings {
  return { ...DEFAULT_SETTINGS, ...(db ?? {}) } as PublicSettings;
}
