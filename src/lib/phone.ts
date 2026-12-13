// Utilidades telefónicas — Bolivia.
// Celulares bolivianos: 8 dígitos, inician en 6 o 7. Prefijo internacional +591.
// En la base de datos se guarda el formato nacional de 8 dígitos (ej. "70012345").

export const BO_COUNTRY_CODE = "591";

/** Normaliza cualquier formato (+591..., 591..., 00591..., espacios) a 8 dígitos nacionales. */
export function nationalBO(raw: string): string {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("00591")) d = d.slice(5);
  else if (d.startsWith("591") && d.length > 8) d = d.slice(3);
  if (d.length > 8) d = d.slice(-8);
  return d;
}

/** Valida celular boliviano: 8 dígitos iniciando en 6 o 7. */
export function isValidBOPhone(raw: string): boolean {
  return /^[67]\d{7}$/.test(nationalBO(raw));
}

/** Formato internacional sin + para wa.me (ej. "59170012345"). */
export function toIntlBO(raw: string): string {
  return `${BO_COUNTRY_CODE}${nationalBO(raw)}`;
}

/** Formato legible (ej. "+591 7001 2345"). */
export function formatBO(raw: string): string {
  const n = nationalBO(raw);
  if (n.length !== 8) return String(raw);
  return `+${BO_COUNTRY_CODE} ${n.slice(0, 4)} ${n.slice(4)}`;
}
