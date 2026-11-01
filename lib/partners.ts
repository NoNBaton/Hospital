// Флаг partner приходит с сервера (/api/places) и действует до оплаченной даты
export function isPartner(p: { partner?: boolean }): boolean {
  return p.partner === true;
}