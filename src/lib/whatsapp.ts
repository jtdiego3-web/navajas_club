import { SHOP } from "./constants";

export function waLink(phoneDigits: string, message: string): string {
  const digits = phoneDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function bookingMessageToAdmin(opts: {
  serviceName: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  price?: number;
  address?: string;
}): string {
  const address = opts.address || SHOP.address;
  return (
    `✂️ *NUEVA RESERVA — Navaja's Club*\n` +
    `———————————\n` +
    `👤 Cliente: ${opts.clientName}\n` +
    `📱 Cel: +591 ${opts.clientPhone}\n` +
    `💈 Servicio: ${opts.serviceName}${opts.price ? ` (Bs ${opts.price})` : ""}\n` +
    `📅 Fecha: ${opts.date}\n` +
    `⏰ Hora: ${opts.time}\n` +
    `📍 ${address}\n` +
    `———————————\n` +
    `Confirma la cita respondiendo a este mensaje.`
  );
}

export function bookingConfirmToClient(opts: {
  serviceName: string;
  date: string;
  time: string;
  clientName: string;
  address?: string;
}): string {
  const address = opts.address || SHOP.address;
  return (
    `Hola ${opts.clientName}, tu cita en *Navaja's Club* está pre-registrada:\n` +
    `💈 ${opts.serviceName} · 📅 ${opts.date} ${opts.time}\n` +
    `📍 ${address}\n` +
    `Te esperamos. ¡Gracias por confiar en el Club!`
  );
}

export function adminToClientMessage(opts: {
  clientName: string;
  date: string;
  time: string;
  serviceName: string;
}): string {
  return (
    `Hola ${opts.clientName}, soy de *Navaja's Club* 💈\n` +
    `Te escribo sobre tu cita: ${opts.serviceName} el ${opts.date} a las ${opts.time}.\n` +
    `¿Confirmas tu asistencia?`
  );
}

/** Mensaje con el código de acceso al Portal de Miembros. */
export function otpMessage(opts: { code: string; name?: string }): string {
  return (
    `🔐 *Navaja's Club — Código de acceso*\n` +
    `———————————\n` +
    `${opts.name ? `Hola ${opts.name}, tu` : `Tu`} código para ingresar al Portal de Miembros es:\n\n` +
    `*${opts.code}*\n\n` +
    `Válido por 10 minutos. No lo compartas con nadie.`
  );
}

/** Mensaje de aviso al miembro cuando su corte queda aprobado. */
export function cutApprovedMessage(opts: { name: string; stamps: number; freeCut: boolean }): string {
  return (
    `✅ *Navaja's Club — Corte aprobado*\n` +
    `Hola ${opts.name}, tu corte fue aprobado y sumaste +1 sello.\n` +
    `⭐ Llevas ${opts.stamps}/8 sellos.` +
    (opts.freeCut ? `\n🎁 ¡Tienes 1 CORTE GRATIS disponible!` : ``)
  );
}
