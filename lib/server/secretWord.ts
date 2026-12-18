/** «Кошка », «кошка» и «КОШКА» считаются одним и тем же словом */
export const normalizeWord = (v: unknown) =>
  String(v || "").normalize("NFC").trim().toLowerCase().replaceAll("ё", "е");