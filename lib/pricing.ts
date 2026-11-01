export const FEE_RATE = 0.05;
export const FEE_MIN = 3000;
export const FEE_MAX = 15000;

/** Сервисный сбор для пациента: только при онлайн-оплате. */
export function serviceFee(price: number, pay: "clinic" | "online"): number {
  if (pay !== "online") return 0;
  const raw = Math.min(FEE_MAX, Math.max(FEE_MIN, price * FEE_RATE));
  return Math.round(raw / 1000) * 1000;
}

// Подписка «Семья»
export const FAMILY_PRICE = 49000; // сум/мес
export const FREE_PER_MONTH = 1; // бесплатных расшифровок в месяц
export const FAMILY_MAX_MEMBERS = 6;

// Платный слот «Партнёр» для клиник (для калькулятора): сум/мес
export const PARTNER_MONTHLY = 400000;