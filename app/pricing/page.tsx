"use client";

import { useState } from "react";
import { useApp } from "@/components/AppContext";
import { useSession, type Me } from "@/components/SessionContext";
import PayModal, { type PayMethod } from "@/components/PayModal";
import { fmtDate, fmtSum } from "@/lib/format";
import { FREE_PER_MONTH, FAMILY_PRICE } from "@/lib/pricing";
import { FAMILY_MAX_MEMBERS } from "@/lib/pricing";

type L = { uz: string; ru: string; en: string };

const PLANS: { id: "free" | "family"; name: L; featured?: boolean; items: L[] }[] = [
  {
    id: "free",
    name: { uz: "Bepul", ru: "Бесплатный", en: "Free" },
    items: [
      { uz: `Oyiga ${FREE_PER_MONTH} ta tahlil`, ru: `${FREE_PER_MONTH} расшифровка в месяц`, en: `${FREE_PER_MONTH} report per month` },
      { uz: "Shifoxona va dorixona qidirish", ru: "Поиск больниц и аптек", en: "Hospital and pharmacy search" },
      { uz: "Navbatsiz yozilish", ru: "Запись без очереди", en: "Booking without the queue" },
    ],
  },
  {
    id: "family",
    name: { uz: "Oila", ru: "Семья", en: "Family" },
    featured: true,
    items: [
      { uz: "Cheklovsiz tahlil", ru: "Расшифровки без лимита", en: "Unlimited reports" },
      { uz: `${FAMILY_MAX_MEMBERS} tagacha oila a'zosi`, ru: `До ${FAMILY_MAX_MEMBERS} членов семьи`, en: `Up to ${FAMILY_MAX_MEMBERS} family members` },
      { uz: "Ko'rsatkichlar dinamikasi", ru: "Динамика показателей", en: "Trends over time" },
      { uz: "Takroriy tahlil eslatmasi", ru: "Напоминание о повторной сдаче", en: "Retest reminders" },
    ],
  },
];

const T = {
  title: { uz: "Tariflar", ru: "Тарифы", en: "Pricing" },
  sub: {
    uz: "Oddiy narxlar, yashirin to'lovlarsiz.",
    ru: "Простые цены без скрытых платежей.",
    en: "Simple prices, no hidden fees.",
  },
  period: { uz: "so'm / 30 kun", ru: "сум / 30 дней", en: "UZS / 30 days" },
  free: { uz: "0 so'm", ru: "0 сум", en: "0 UZS" },
  choose: { uz: "Tanlash", ru: "Выбрать", en: "Choose" },
  extend: { uz: "30 kunga uzaytirish", ru: "Продлить на 30 дней", en: "Extend by 30 days" },
  current: { uz: "Hozirgi tarif", ru: "Ваш тариф", en: "Your plan" },
  base: { uz: "Asosiy tarif", ru: "Базовый тариф", en: "Base plan" },
  active: { uz: "Faol", ru: "Активен", en: "Active" },
  until: { uz: "gacha", ru: "до", en: "until" },
  note: {
    uz: "Bu tashxis emas. Dori va dozalarni faqat shifokor belgilaydi.",
    ru: "Это не диагноз. Лекарства и дозы назначает только врач.",
    en: "This is not a diagnosis. Only a doctor prescribes medicines and doses.",
  },
} as const;

export default function PricingPage() {
  const { lang } = useApp();
  const { me, setMe, openAuth } = useSession();
  const [paying, setPaying] = useState(false);

  const paid = !!me?.plan?.paid;
  const until = paid && me?.plan?.until ? fmtDate(lang, new Date(me.plan.until), { day: "numeric", month: "long" }) : "";

  async function handlePay(m: PayMethod): Promise<string | null> {
    try {
      const r = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "plan", on: true, method: m }),
      });
      const j = (await r.json()) as Me & { error?: string };
      if (!r.ok) return j.error ?? "net";
      setMe(j);
      return null;
    } catch {
      return "net";
    }
  }

  function choose() {
    if (!me?.user) return openAuth();
    setPaying(true);
  }

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }}>
      <h1 style={{ fontSize: 40, fontWeight: 800 }}>{T.title[lang]}</h1>
      <p className="muted" style={{ marginTop: 8 }}>{T.sub[lang]}</p>

      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", marginTop: 28 }}>
        {PLANS.map((p) => (
          <article
            key={p.id}
            style={{
              borderRadius: 18,
              padding: 24,
              background: "var(--surface, rgba(20,35,60,.6))",
              border: p.featured ? "2px solid var(--accent, #4f9bff)" : "1px solid var(--line, rgba(120,160,255,.25))",
            }}
          >
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{p.name[lang]}</h2>
            <div style={{ margin: "14px 0 4px", fontSize: 32, fontWeight: 800 }}>
              {p.id === "family" ? `${fmtSum(FAMILY_PRICE)}` : T.free[lang]}
            </div>
            {p.id === "family" && <div className="muted" style={{ fontSize: 14 }}>{T.period[lang]}</div>}

            <ul style={{ listStyle: "none", padding: 0, margin: "20px 0", display: "grid", gap: 10 }}>
              {p.items.map((it) => (
                <li key={it.en} style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: "var(--ok, #6fe0b5)" }}>✓</span>
                  <span>{it[lang]}</span>
                </li>
              ))}
            </ul>

            {p.id === "family" ? (
              <div style={{ display: "grid", gap: 8 }}>
                {paid && (
                  <div className="muted" style={{ textAlign: "center", fontSize: 14 }}>
                    {T.active[lang]} {T.until[lang]} {until}
                  </div>
                )}
                <button className="btn btn--accent" style={{ width: "100%", height: 44 }} onClick={choose}>
                  {paid ? T.extend[lang] : T.choose[lang]}
                </button>
              </div>
            ) : (
              !paid && (
                <div className="muted" style={{ textAlign: "center", padding: "11px 0" }}>
                  {me?.user ? T.current[lang] : T.base[lang]}
                </div>
              )
            )}
          </article>
        ))}
      </div>

      <p className="muted" style={{ fontSize: 14, marginTop: 32 }}>{T.note[lang]}</p>

      {paying && <PayModal onClose={() => setPaying(false)} onPay={handlePay} />}
    </main>
  );
}