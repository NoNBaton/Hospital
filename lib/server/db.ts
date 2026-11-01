import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import type { Entry, Marker, Member } from "@/lib/family";
import { FREE_PER_MONTH } from "@/lib/pricing";

export type User = {
  id: string;
  email: string;
  name: string;
  salt: string;
  hash: string;
  createdAt: string;
  planUntil: string | null; // подписка «Семья» активна, пока дата в будущем
};
type MemberRow = Member & { userId: string };
type EntryRow = Entry & { userId: string };
export type PartnerRow = { id: string; match: string; until: string };
type DB = { users: User[]; members: MemberRow[]; entries: EntryRow[]; partners: PartnerRow[] };

// База лежит в домашней папке, вне проекта: dev-сервер не перезагружается при записи
const FILE = process.env.DB_FILE || path.join(os.homedir(), ".navbat-free", "db.json");
// globalThis: в dev у каждого роута может быть своя копия модуля, а база должна быть одна
const g = globalThis as unknown as { __nfdb?: DB };

export function db(): DB {
  if (!g.__nfdb) {
    try {
      g.__nfdb = JSON.parse(fs.readFileSync(FILE, "utf8")) as DB;
    } catch {
      g.__nfdb = { users: [], members: [], entries: [], partners: [] };
    }
    g.__nfdb.partners ??= [];
  }
  return g.__nfdb;
}

export function save() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const data = JSON.stringify(db());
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
export function saveAnalysis(userId: string, a: AnalysisLike) {
  const d = db();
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
  save();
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
  return db().partners.some(
    (x) => new Date(x.until).getTime() > now && (x.match === p.id || (x.match.length >= 4 && name.includes(x.match.toLowerCase()))),
  );
}