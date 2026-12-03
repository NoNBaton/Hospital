"use client";

import { useApp } from "./AppContext";

type L = { uz: string; ru: string; en: string };
export type Doc = {
  name: L;
  spec: L;
  clinic: string;
  years: number;
  rating: number;
  reviews: number;
  slot: L;
  hue: number;
};

export const DOCS: Doc[] = [
  {
    name: { uz: "Dilshod Karimov", ru: "Дилшод Каримов", en: "Dilshod Karimov" },
    spec: { uz: "Terapevt", ru: "Терапевт", en: "General practitioner" },
    clinic: "Medline Clinic",
    years: 14, rating: 4.9, reviews: 212,
    slot: { uz: "Bugun 16:30", ru: "Сегодня 16:30", en: "Today 16:30" },
    hue: 215,
  },
  {
    name: { uz: "Malika Rahimova", ru: "Малика Рахимова", en: "Malika Rakhimova" },
    spec: { uz: "Endokrinolog", ru: "Эндокринолог", en: "Endocrinologist" },
    clinic: "Shifo Center",
    years: 11, rating: 4.8, reviews: 168,
    slot: { uz: "Bugun 18:00", ru: "Сегодня 18:00", en: "Today 18:00" },
    hue: 170,
  },
  {
    name: { uz: "Aziz Yusupov", ru: "Азиз Юсупов", en: "Aziz Yusupov" },
    spec: { uz: "Kardiolog", ru: "Кардиолог", en: "Cardiologist" },
    clinic: "Heart Care",
    years: 19, rating: 4.9, reviews: 305,
    slot: { uz: "Ertaga 09:15", ru: "Завтра 09:15", en: "Tomorrow 09:15" },
    hue: 350,
  },
  {
    name: { uz: "Nigora Tursunova", ru: "Нигора Турсунова", en: "Nigora Tursunova" },
    spec: { uz: "Gematolog", ru: "Гематолог", en: "Hematologist" },
    clinic: "Medline Clinic",
    years: 9, rating: 4.7, reviews: 94,
    slot: { uz: "Ertaga 11:40", ru: "Завтра 11:40", en: "Tomorrow 11:40" },
    hue: 275,
  },
  {
    name: { uz: "Bobur Saidov", ru: "Бобур Саидов", en: "Bobur Saidov" },
    spec: { uz: "Nevrolog", ru: "Невролог", en: "Neurologist" },
    clinic: "Neuro Plus",
    years: 16, rating: 4.8, reviews: 187,
    slot: { uz: "Bugun 17:20", ru: "Сегодня 17:20", en: "Today 17:20" },
    hue: 30,
  },
  {
    name: { uz: "Zarina Abdullayeva", ru: "Зарина Абдуллаева", en: "Zarina Abdullaeva" },
    spec: { uz: "Pediatr", ru: "Педиатр", en: "Pediatrician" },
    clinic: "Kids Health",
    years: 12, rating: 5.0, reviews: 241,
    slot: { uz: "Ertaga 10:00", ru: "Завтра 10:00", en: "Tomorrow 10:00" },
    hue: 140,
  },
];

const TXT = {
  years: { uz: "yil tajriba", ru: "лет опыта", en: "yrs experience" },
  reviews: { uz: "sharh", ru: "отзывов", en: "reviews" },
  next: { uz: "Eng yaqin vaqt", ru: "Ближайшее время", en: "Next slot" },
  book: { uz: "Yozilish", ru: "Записаться", en: "Book" },
  demo: { uz: "Namunaviy ma'lumotlar", ru: "Демо-данные", en: "Demo data" },
  none: { uz: "Hech narsa topilmadi", ru: "Ничего не найдено", en: "Nothing found" },
} as const;

function initials(n: string) {
  return n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
}

export default function RecoDoctors({
  query = "",
  spec = "",
}: {
  query?: string;
  spec?: string; // spec.en, например "Cardiologist"; пусто = все
}) {
  const { lang } = useApp();
  const q = query.trim().toLowerCase();

  const list = DOCS.filter((d) => {
    if (spec && d.spec.en !== spec) return false;
    if (!q) return true;
    return [d.name[lang], d.name.en, d.spec[lang], d.clinic].some((s) =>
      s.toLowerCase().includes(q),
    );
  });

  return (
    <div>
      <div className="reco__demo">{TXT.demo[lang]}</div>

      {list.length === 0 && <p style={{ opacity: 0.7 }}>{TXT.none[lang]}</p>}

      <div className="reco">
        {list.map((d) => {
          const name = d.name[lang];
          return (
            <article className="reco__card" key={d.name.en}>
              <div className="reco__top">
                <div
                  className="reco__ava"
                  style={{
                    background: `linear-gradient(135deg, hsl(${d.hue} 75% 55%), hsl(${(d.hue + 40) % 360} 70% 42%))`,
                  }}
                  aria-hidden="true"
                >
                  {initials(name)}
                </div>
                <div className="reco__who">
                  <h3>{name}</h3>
                  <span className="reco__spec">{d.spec[lang]}</span>
                </div>
                <span className="reco__rate">★ {d.rating.toFixed(1)}</span>
              </div>

              <div className="reco__meta">
                <span>{d.clinic}</span>
                <span>
                  {d.years} {TXT.years[lang]}
                </span>
                <span>
                  {d.reviews} {TXT.reviews[lang]}
                </span>
              </div>

              <div className="reco__bottom">
                <div>
                  <span className="reco__lbl">{TXT.next[lang]}</span>
                  <b>{d.slot[lang]}</b>
                </div>
                <a className="btn btn--primary btn--sm" href="/#find">
                  {TXT.book[lang]}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}