"use client";

import { useState } from "react";
import { useApp } from "@/components/AppContext";
import RecoDoctors, { DOCS } from "@/components/RecoDoctors";

const T = {
  title: { uz: "Shifokorlar", ru: "Врачи", en: "Doctors" },
  search: { uz: "Ism, mutaxassislik yoki klinika", ru: "Имя, специальность или клиника", en: "Name, specialty or clinic" },
  all: { uz: "Hammasi", ru: "Все", en: "All" },
  note: {
    uz: "Bu tashxis emas. Navbat-free natijani tushuntiradi va shifokorga yo'naltiradi.",
    ru: "Это не диагноз. Navbat-free объясняет результат и направляет к врачу.",
    en: "This is not a diagnosis. Navbat-free explains results and points you to a doctor.",
  },
} as const;

export default function DoctorsPage() {
  const { lang } = useApp();
  const [query, setQuery] = useState("");
  const [spec, setSpec] = useState("");

  const specs = DOCS.map((d) => ({ key: d.spec.en, label: d.spec[lang] }));

  const chip = (active: boolean): React.CSSProperties => ({
    padding: "7px 14px",
    borderRadius: 999,
    cursor: "pointer",
    border: "1px solid rgba(255,255,255,.2)",
    background: active ? "#4f9bff" : "transparent",
    color: active ? "#fff" : "inherit",
    fontWeight: active ? 600 : 400,
  });

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 20 }}>{T.title[lang]}</h1>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={T.search[lang]}
        style={{
          width: "100%", maxWidth: 520, padding: "12px 16px", borderRadius: 12,
          border: "1px solid rgba(255,255,255,.2)", background: "rgba(20,35,60,.6)", color: "inherit",
        }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "18px 0 28px" }}>
        <button style={chip(spec === "")} onClick={() => setSpec("")}>{T.all[lang]}</button>
        {specs.map((s) => (
          <button key={s.key} style={chip(spec === s.key)} onClick={() => setSpec(s.key)}>
            {s.label}
          </button>
        ))}
      </div>

      <RecoDoctors query={query} spec={spec} />

      <p style={{ opacity: 0.6, fontSize: 14, marginTop: 32 }}>{T.note[lang]}</p>
    </main>
  );
}