"use client";

import { useApp } from "./AppContext";

// ДЕМО-данные. Замените настоящими отзывами и уберите плашку demo, когда они появятся.
const DEMO = [
  {
    name: { uz: "Dilnoza", ru: "Дилноза", en: "Dilnoza" },
    stars: 5,
    text: {
      uz: "Tahlil natijasini sodda tilda tushuntirib berdi, qaysi shifokorga borishni ham aytdi.",
      ru: "Объяснили результат анализа простым языком и подсказали, к какому врачу идти.",
      en: "It explained my lab results in plain words and told me which doctor to see.",
    },
  },
  {
    name: { uz: "Rustam", ru: "Рустам", en: "Rustam" },
    stars: 5,
    text: {
      uz: "Navbatda turmasdan yozildim, SMS eslatma keldi. Vaqt tejaldi.",
      ru: "Записался без очереди, пришло напоминание по SMS. Сэкономил много времени.",
      en: "Booked without waiting in line and got an SMS reminder. Saved a lot of time.",
    },
  },
  {
    name: { uz: "Malika", ru: "Малика", en: "Malika" },
    stars: 4,
    text: {
      uz: "Oila uchun tahlillar tarixi qulay. Ko'rsatkichlar o'zgarishini grafikda ko'rish yoqdi.",
      ru: "История анализов для всей семьи очень удобна. Нравится видеть динамику на графике.",
      en: "The family history is handy. I like seeing how values change on the chart.",
    },
  },
  {
    name: { uz: "Jasur", ru: "Жасур", en: "Jasur" },
    stars: 5,
    text: {
      uz: "Eng yaqin shifoxonani marshrut bilan topdim. Shoshilinch paytda juda foydali.",
      ru: "Нашёл ближайшую больницу с маршрутом. В срочной ситуации очень выручило.",
      en: "Found the nearest hospital with a route. Very useful in an urgent situation.",
    },
  },
] as const;

const TXT = {
  uz: { title: "Foydalanuvchilar fikri", demo: "Demo-sharhlar: ko'rinish namunasi, haqiqiy foydalanuvchilar fikri emas." },
  ru: { title: "Отзывы пользователей", demo: "Демо-отзывы: пример оформления, не мнения реальных пользователей." },
  en: { title: "What users say", demo: "Demo reviews: a layout sample, not opinions of real users." },
} as const;

export default function Reviews() {
  const { lang } = useApp();
  const L = TXT[lang];
  return (
    <div className="reviews reveal">
      <div className="reviews__head">
        <h3>{L.title}</h3>
        <span className="tag">demo</span>
      </div>
      <div className="reviews__grid">
        {DEMO.map((r, i) => (
          <figure key={i} className="review">
            <div className="review__stars" aria-label={`${r.stars}/5`}>
              {"★".repeat(r.stars)}
              <span className="muted">{"★".repeat(5 - r.stars)}</span>
            </div>
            <blockquote>{r.text[lang]}</blockquote>
            <figcaption>
              <span className="review__av">{r.name[lang][0]}</span>
              {r.name[lang]}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="muted" style={{ fontSize: 12.5 }}>{L.demo}</div>
    </div>
  );
}