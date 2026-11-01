// OpenStreetMap xizmatlari qoidasi: User-Agent ilovani va haqiqiy kontaktni ko'rsatishi kerak.
// Nominatim soxta manzillarni bloklaydi — OSM_CONTACT ga o'z emailingiz yoki saytingizni yozing.
if (!process.env.OSM_CONTACT && process.env.NODE_ENV !== "production") {
  console.warn("[osm] OSM_CONTACT is empty: Nominatim/Overpass may block requests. Set it in .env.local");
}

export const OSM_UA = `NavbatFree/0.1 (${process.env.OSM_CONTACT || "contact-not-set"})`;

export function num(v: string | null, min: number, max: number): number | null {
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}