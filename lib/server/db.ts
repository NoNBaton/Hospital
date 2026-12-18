import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";
import type { Entry, Marker, Member } from "@/lib/family";
import { FREE_PER_MONTH } from "@/lib/pricing";

export type User = {
  id: string;
  email: string;
  name: string;
  salt: string;
  hash: string;
  // секретное слово для восстановления пароля (хранится только хэш)
  secretSalt?: string;
  secretHash?: string;
  resetFails?: number; // неверные попытки подряд
  resetLockUntil?: number; // до этого времени восстановление закрыто
  createdAt: string;
  planUntil: string | null; // подписка «Семья» активна, пока дата в будущем
};
type MemberRow = Member & { userId: string };
type EntryRow = Entry & { userId: string };
export type PartnerRow = { id: string; match: string; until: string };
type DB = { users: User[]; members: MemberRow[]; entries: EntryRow[]; partners: PartnerRow[] };

// Хранилище: Neon Postgres, если задан DATABASE_URL (Vercel), иначе файл (локальная разработка).
// В Neon вся база лежит одной JSON-строкой в таблице kv.
const FILE = process.env.DB_FILE || path.join(os.homedir(), ".navbat-free", "db.json");
const g = globalThis as unknown as { __nfdb?: DB; __nfready?: boolean };
const empty = (): DB => ({ users: [], members: [], entries: [], partners: [] });
const sql = () => (process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null);

/** Вызывать в начале каждого роута, который читает или пишет данные */
export async function loadDb(): Promise<DB> {
  const q = sql();
  let data: DB | null = null;
  if (q) {
    if (!g.__nfready) {
      await q`CREATE TABLE IF NOT EXISTS kv (key text PRIMARY KEY, value jsonb NOT NULL)`;
      g.__nfready = true;
    }
    const rows = (await q`SELECT value FROM kv WHERE key = 'db'`) as { value: DB }[];
    data = rows[0]?.value ?? null;
  } else if (!g.__nfdb) {
    try {
      data = JSON.parse(fs.readFileSync(FILE, "utf8")) as DB;
    } catch {
      data = null;
    }
  } else {
    return g.__nfdb;
  }
  const fresh = data ?? empty();
  fresh.partners ??= [];
  // обновляем объект на месте: ссылки, уже взятые параллельными запросами, остаются валидными
  g.__nfdb = g.__nfdb ? Object.assign(g.__nfdb, fresh) : fresh;
  return g.__nfdb;
}

/** Синхронный доступ к данным, загруженным через loadDb() в этом же запросе */
export function db(): DB {
  if (!g.__nfdb) throw new Error("db not loaded: call await loadDb() first");
  return g.__nfdb;
}

export async function save() {
  const data = JSON.stringify(db());
  const q = sql();
  if (q) {
    await q`INSERT INTO kv (key, value) VALUES ('db', ${data}::jsonb)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    return;
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  try {
    const tmp = FILE + ".tmp";
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, FILE);
  } catch {
    // Windows иногда не даёт заменить файл через rename — пишем напрямую
    fs.writeFileSync(FILE, data);
  }
}

export const newId = () => crypto.randomUUID();

export function isPaid(u: User): boolean {
  return !!u.planUntil && new Date(u.planUntil).getTime() > Date.now();
}

export function usedThisMonth(userId: string): number {
  const n = new Date();
  return db().entries.filter((e) => {
    if (e.userId !== userId) return false;
    const d = new Date(e.at);
    return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth();
  }).length;
}

type AnalysisLike = {
  lab?: string | null;
  doctor?: string;
  items: { name: string; value: number | null; unit: string; status: string; ref_low: number | null; ref_high: number | null }[];
};

/** Сохраняет только числовые показатели. Фото бланка на сервере не хранится. */
export async function saveAnalysis(userId: string, a: AnalysisLike) {
  const d = await loadDb();
  const owner = d.members.find((m) => m.userId === userId);
  if (!owner) return;
  const markers: Marker[] = a.items
    .filter((i) => typeof i.value === "number")
    .map((i) => ({ name: i.name, value: i.value as number, unit: i.unit, status: i.status, ref_low: i.ref_low, ref_high: i.ref_high }));
  if (!markers.length) return;
  d.entries.unshift({
    id: newId(),
    userId,
    memberId: owner.id,
    at: new Date().toISOString(),
    lab: a.lab ?? null,
    doctor: a.doctor ?? "",
    markers,
  });
  await save();
}

export function snapshot(u: User) {
  const d = db();
  return {
    user: { email: u.email, name: u.name },
    plan: { paid: isPaid(u), until: u.planUntil, used: usedThisMonth(u.id), limit: FREE_PER_MONTH },
    members: d.members.filter((m) => m.userId === u.id).map((m) => ({ id: m.id, name: m.name })),
    entries: d.entries
      .filter((e) => e.userId === u.id)
      .map((e) => ({ id: e.id, memberId: e.memberId, at: e.at, lab: e.lab, doctor: e.doctor, markers: e.markers })),
  };
}

/** «Рекомендуем»: платная запись действует до даты until */
export function partnerFlag(p: { id: string; name: string | null }): boolean {
  const now = Date.now();
  const name = (p.name ?? "").toLowerCase();
  if (!g.__nfdb) return false;
  return db().partners.some(
    (x) => new Date(x.until).getTime() > now && (x.match === p.id || (x.match.length >= 4 && name.includes(x.match.toLowerCase()))),
  );
}