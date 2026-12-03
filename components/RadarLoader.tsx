"use client";

import { useApp } from "./AppContext";

const TXT = {
  uz: "Eng yaqin shifoxonalarni qidiryapmiz…",
  ru: "Ищем ближайшие больницы…",
  en: "Looking for the nearest hospitals…",
} as const;

// позиции меток в процентах и задержка появления (сек)
const BLIPS = [
  { x: 70, y: 28, d: 0.5 },
  { x: 28, y: 64, d: 1.3 },
  { x: 76, y: 70, d: 2.1 },
  { x: 40, y: 22, d: 2.9 },
];

export default function RadarLoader({ label }: { label?: string }) {
  const { lang } = useApp();
  return (
    <div className="radar-wrap" role="status" aria-live="polite">
      <div className="radar" aria-hidden="true">
        <span className="radar__ring radar__ring--1" />
        <span className="radar__ring radar__ring--2" />
        <span className="radar__ring radar__ring--3" />
        <span className="radar__sweep" />
        {BLIPS.map((b, i) => (
          <span
            key={i}
            className="radar__blip"
            style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `${b.d}s` }}
          />
        ))}
        <span className="radar__me" />
      </div>
      <div className="radar__label">{label ?? TXT[lang]}</div>
    </div>
  );
}