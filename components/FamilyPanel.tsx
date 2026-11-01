"use client";

import { useMemo, useState } from "react";
import { useApp } from "./AppContext";
import { useSession, type Me } from "./SessionContext";
import PayModal, { type PayMethod } from "./PayModal";
import Icon from "./Icon";
import { fmtDate, fmtSum } from "@/lib/format";
import { FAMILY_MAX_MEMBERS, FAMILY_PRICE } from "@/lib/pricing";
import { RETEST_DAYS } from "@/lib/family";

const TXT = {
  uz: {
    plan: "Tarif", free: "Bepul", family: "Oila", used: "Shu oyda", of: "dan", until: "gacha",
    sub: "«Oila» obunasini rasmiylashtirish", extend: "30 kunga uzaytirish", unsub: "O'chirish (demo)", perMonth: "so'm/oy",
    perks: "Cheklovsiz tahlil, 6 tagacha oila a'zosi, dinamika, takroriy tahlil eslatmasi.",
    freeNote: "Bepul tarifda oyiga 1 ta tahlil. Tushuntirilgan tahlillar o'chirilmaydi va limitga qo'shiladi.",
    members: "Oila a'zolari", add: "Qo'shish", name: "Ism", me: "Men",
    locked: "Ko'proq a'zo qo'shish uchun «Oila» obunasi kerak.",
    history: "Tahlillar tarixi", empty: "Hozircha tahlil yo'q. Tushuntirilgan tahlil shu yerda saqlanadi.",
    trend: "Ko'rsatkich dinamikasi", pick: "Ko'rsatkich", few: "Grafik uchun kamida 2 ta tahlil kerak.",
    repeat: "Takroriy tahlil", overdue: "muddati o'tgan", norm: "me'yor",
    login: "Tarix, oila va obuna uchun akkauntga kiring.", enter: "Kirish / ro'yxatdan o'tish",
    e_plan_required: "Buning uchun «Oila» obunasi kerak.", e_net: "Xatolik. Qayta urinib ko'ring.",
  },
  ru: {
    plan: "Тариф", free: "Бесплатный", family: "Семья", used: "В этом месяце", of: "из", until: "до",
    sub: "Оформить подписку «Семья»", extend: "Продлить на 30 дней", unsub: "Отключить (демо)", perMonth: "сум/мес",
    perks: "Расшифровки без лимита, до 6 членов семьи, динамика, напоминание о повторной сдаче.",
    freeNote: "На бесплатном тарифе 1 расшифровка в месяц. Расшифровки не удаляются и учитываются в лимите.",
    members: "Члены семьи", add: "Добавить", name: "Имя", me: "Я",
    locked: "Чтобы добавить больше людей, нужна подписка «Семья».",
    history: "История анализов", empty: "Пока пусто. Расшифрованные анализы сохраняются здесь.",
    trend: "Динамика показателя", pick: "Показатель", few: "Для графика нужно минимум 2 анализа.",
    repeat: "Повторить анализ", overdue: "просрочено", norm: "норма",
    login: "Войдите, чтобы сохранять историю, добавлять семью и подключать подписку.", enter: "Войти / зарегистрироваться",
    e_plan_required: "Для этого нужна подписка «Семья».", e_net: "Ошибка. Попробуйте ещё раз.",
  },
  en: {
    plan: "Plan", free: "Free", family: "Family", used: "This month", of: "of", until: "until",
    sub: "Get the Family plan", extend: "Extend by 30 days", unsub: "Turn off (demo)", perMonth: "UZS/mo",
    perks: "Unlimited reports, up to 6 family members, trends, retest reminders.",
    freeNote: "The free plan includes 1 report per month. Reports can't be deleted and count toward the limit.",
    members: "Family members", add: "Add", name: "Name", me: "Me",
    locked: "Adding more people needs the Family plan.",
    history: "Report history", empty: "Nothing yet. Explained reports are saved here.",
    trend: "Marker trend", pick: "Marker", few: "At least 2 reports are needed for a chart.",
    repeat: "Retest", overdue: "overdue", norm: "range",
    login: "Log in to save history, add family and turn on the plan.", enter: "Log in / sign up",
    e_plan_required: "This needs the Family plan.", e_net: "Something went wrong. Try again.",
  },
} as const;

export default function FamilyPanel() {
  const { lang } = useApp();
  const L = TXT[lang];
  const { me, setMe, openAuth } = useSession();
  const [member, setMember] = useState("");
  const [newName, setNewName] = useState("");
  const [marker, setMarker] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const members = me?.members ?? [];
  const mid = members.some((m) => m.id === member) ? member : members[0]?.id ?? "";

  const mine = useMemo(
    () => (me ? me.entries.filter((e) => e.memberId === mid).sort((a, b) => +new Date(a.at) - +new Date(b.at)) : []),
    [me, mid],
  );
  const names = useMemo(() => Array.from(new Set(mine.flatMap((e) => e.markers.map((m) => m.name)))), [mine]);
  const active = marker && names.includes(marker) ? marker : names[0] ?? "";

  if (!me) return null;
  if (!me.user) {
    return (
      <div className="empty">
        <Icon name="doc" size={20} />
        <span style={{ flex: 1 }}>{L.login}</span>
        <button className="btn btn--accent btn--sm" onClick={openAuth}>{L.enter}</button>
      </div>
    );
  }

  const paid = !!me.plan?.paid;
  const label = (m: { name: string }) => m.name || L.me;

  /** Возвращает код ошибки или null */
  async function act(body: object): Promise<string | null> {
    setMsg(null);
    try {
      const r = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = (await r.json()) as Me & { error?: string };
      if (!r.ok) {
        const code = j.error ?? "net";
        setMsg((L as Record<string, string>)[`e_${code}`] ?? L.e_net);
        return code;
      }
      setMe(j);
      return null;
    } catch {
      setMsg(L.e_net);
      return "net";
    }
  }

  const points = mine
    .map((e) => ({ at: e.at, m: e.markers.find((x) => x.name === active) }))
    .filter((p): p is { at: string; m: NonNullable<typeof p.m> } => !!p.m);
  const last = mine[mine.length - 1];
  const retest = last ? new Date(+new Date(last.at) + RETEST_DAYS * 86400000) : null;

  return (
    <div className="fam">
      <div className="fam__plan">
        <div>
          <div className="label">{L.plan}</div>
          <div className="fam__title">{paid ? L.family : L.free}</div>
          <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
            {paid
              ? `${L.perks} ${L.until} ${fmtDate(lang, new Date(me.plan!.until!), { day: "numeric", month: "long" })}.`
              : `${L.used}: ${me.plan?.used ?? 0} ${L.of} ${me.plan?.limit ?? 1}`}
          </div>
          {!paid && <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>{L.freeNote}</div>}
        </div>
        <div className="fam__buy">
          <div className="num" style={{ fontWeight: 600 }}>
            {fmtSum(FAMILY_PRICE)} {L.perMonth}
          </div>
          <div className="route__actions">
            <button className="btn btn--sm btn--accent" onClick={() => setPaying(true)}>
              {paid ? L.extend : L.sub}
            </button>
            {paid && (
              <button className="btn btn--sm btn--ghost" onClick={() => act({ action: "plan", on: false })}>
                {L.unsub}
              </button>
            )}
          </div>
        </div>
        {msg && <div className="err" style={{ gridColumn: "1 / -1" }} role="alert">{msg}</div>}
      </div>

      <div className="fam__body">
        <div className="fam__members">
          <div className="label">{L.members}</div>
          <div className="chips">
            {members.map((m) => (
              <button key={m.id} className="chip" aria-pressed={m.id === mid} onClick={() => setMember(m.id)}>
                {label(m)}
              </button>
            ))}
          </div>
          {paid && members.length < FAMILY_MAX_MEMBERS ? (
            <form
              className="fam__add"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                act({ action: "member", name: newName });
                setNewName("");
              }}
            >
              <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={L.name} maxLength={30} />
              <button className="btn btn--sm" type="submit">{L.add}</button>
            </form>
          ) : (
            !paid && <div className="muted" style={{ fontSize: 12.5 }}>{L.locked}</div>
          )}
          {retest && (
            <div className="fam__retest">
              <Icon name="bell" size={14} /> {L.repeat}: {fmtDate(lang, retest, { day: "numeric", month: "long" })}
              {retest.getTime() < Date.now() && <span className="tag tag--bad">{L.overdue}</span>}
            </div>
          )}
        </div>

        <div className="fam__main">
          <div className="label">{L.trend}</div>
          {names.length === 0 ? (
            <div className="empty">{L.empty}</div>
          ) : (
            <>
              <label className="fam__pick">
                <span className="muted">{L.pick}</span>
                <select className="select" value={active} onChange={(e) => setMarker(e.target.value)}>
                  {names.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              {points.length < 2 ? <div className="muted" style={{ fontSize: 13 }}>{L.few}</div> : <Trend points={points} lang={lang} normLabel={L.norm} />}
            </>
          )}

          <div className="label" style={{ marginTop: 18 }}>{L.history}</div>
          {mine.length === 0 ? (
            <div className="empty">{L.empty}</div>
          ) : (
            <ul className="fam__hist">
              {[...mine].reverse().map((e) => (
                <li key={e.id}>
                  <span className="num">{fmtDate(lang, new Date(e.at), { day: "numeric", month: "short", year: "numeric" })}</span>
                  <span className="muted">{e.lab ?? ""}</span>
                  <span className="muted num">{e.markers.length}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {paying && (
        <PayModal
          onClose={() => setPaying(false)}
          onPay={(m: PayMethod) => act({ action: "plan", on: true, method: m })}
        />
      )}
    </div>
  );
}

function Trend({
  points,
  lang,
  normLabel,
}: {
  points: { at: string; m: { value: number; unit: string; ref_low: number | null; ref_high: number | null } }[];
  lang: "uz" | "ru" | "en";
  normLabel: string;
}) {
  const W = 640, H = 200, P = 30;
  const lastM = points[points.length - 1].m;
  const rl = lastM.ref_low, rh = lastM.ref_high;
  const vals = points.map((p) => p.m.value);
  const lo = Math.min(...vals, rl ?? Infinity);
  const hi = Math.max(...vals, rh ?? -Infinity);
  const span = hi - lo || 1;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P);
  const y = (v: number) => H - P - ((v - lo) / span) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.m.value).toFixed(1)}`).join(" ");
  return (
    <div className="fam__chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="trend">
        {rl !== null && rh !== null && (
          <rect x={P} width={W - 2 * P} y={y(rh)} height={Math.max(2, y(rl) - y(rh))} style={{ fill: "var(--ok-bg)", stroke: "var(--ok)" }} strokeWidth="1" />
        )}
        <path d={path} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={p.at}>
            <circle cx={x(i)} cy={y(p.m.value)} r="4.5" style={{ fill: "var(--accent)", stroke: "var(--bg)" }} strokeWidth="2" />
            <text x={x(i)} y={y(p.m.value) - 10} textAnchor="middle" style={{ fill: "var(--ink)" }} fontSize="12">{p.m.value}</text>
            <text x={x(i)} y={H - 8} textAnchor="middle" style={{ fill: "var(--muted)" }} fontSize="11">
              {fmtDate(lang, new Date(p.at), { day: "numeric", month: "short" })}
            </text>
          </g>
        ))}
      </svg>
      {rl !== null && rh !== null && (
        <div className="muted" style={{ fontSize: 12.5 }}>
          {normLabel}: {rl}–{rh} {lastM.unit}
        </div>
      )}
    </div>
  );
}