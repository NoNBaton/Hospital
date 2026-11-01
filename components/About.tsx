"use client";

import { useApp } from "./AppContext";
import Icon from "./Icon";

const BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT || "";

const TXT = {
  uz: {
    kicker: "Loyiha haqida", title: "Navbat-free nima?",
    lead: "Toshkentdagi bemorlar uchun tibbiy navigator: eng yaqin shifoxonani topamiz, navbatsiz yozamiz va tahlil blankini sodda tilda tushuntiramiz.",
    steps: [
      ["Toping", "Joylashuvingiz bo'yicha shifoxona, klinika va dorixonalar, marshrut bilan."],
      ["Yoziling", "Qulay vaqtni tanlang, SMS va Telegram orqali eslatma oling."],
      ["Tushuning", "Tahlil blankini suratga oling: har bir ko'rsatkich sodda tilda va qaysi shifokorga borish kerakligi bilan."],
    ],
    notTitle: "Muhim", not: "Navbat-free tashxis qo'ymaydi, dori va doza tavsiya qilmaydi. Natijani tushuntiradi va shifokorga yo'naltiradi. Og'ir holatda 103 ga qo'ng'iroq qiling.",
    howTitle: "Qanday ishlaymiz",
    how: "Joylashuv va muassasalar OpenStreetMap ma'lumotlariga asoslangan. Tahlil rasmlari serverda saqlanmaydi, akkauntda faqat raqamli ko'rsatkichlar saqlanadi. Bepul tarifda oyiga 1 ta tahlil, «Oila» obunasida cheklovsiz. «Hamkor» belgisi bor klinikalar joylashtirish uchun haq to'laydi, bu doim ko'rsatiladi.",
    contact: "Aloqa", bot: "Telegram-bot",
  },
  ru: {
    kicker: "О сервисе", title: "Что такое Navbat-free",
    lead: "Медицинский навигатор для жителей Ташкента: находим ближайшую больницу, записываем без очереди и объясняем бланк анализов простым языком.",
    steps: [
      ["Найдите", "Больницы, клиники и аптеки рядом с вами, с маршрутом."],
      ["Запишитесь", "Выберите удобное время и получите напоминание по SMS и в Telegram."],
      ["Поймите", "Сфотографируйте бланк: каждый показатель простыми словами и с подсказкой, к какому врачу идти."],
    ],
    notTitle: "Важно", not: "Navbat-free не ставит диагноз и не назначает лекарства и дозы. Мы объясняем результат и направляем к врачу. При тяжёлом состоянии звоните 103.",
    howTitle: "Как это работает",
    how: "Карта и учреждения берутся из OpenStreetMap. Фото бланков на сервере не хранятся, в аккаунте сохраняются только числовые показатели. На бесплатном тарифе 1 расшифровка в месяц, с подпиской «Семья» без ограничений. Клиники с пометкой «партнёр» платят за размещение, и это всегда указано.",
    contact: "Связь", bot: "Telegram-бот",
  },
  en: {
    kicker: "About", title: "What is Navbat-free",
    lead: "A medical navigator for people in Tashkent: we find the nearest hospital, book without the queue and explain lab reports in plain language.",
    steps: [
      ["Find", "Hospitals, clinics and pharmacies near you, with a route."],
      ["Book", "Pick a time and get reminders by SMS and Telegram."],
      ["Understand", "Photograph the report: every value in plain words, with a hint on which doctor to see."],
    ],
    notTitle: "Important", not: "Navbat-free does not diagnose and does not recommend medicine or doses. We explain results and point you to a doctor. In an emergency call 103.",
    howTitle: "How it works",
    how: "The map and facilities come from OpenStreetMap. Report photos are not stored on the server; your account keeps only the numeric values. The free plan includes 1 report per month, the Family plan is unlimited. Clinics marked as partners pay for placement, and this is always shown.",
    contact: "Contact", bot: "Telegram bot",
  },
} as const;

export default function About() {
  const { lang } = useApp();
  const L = TXT[lang];
  return (
    <div className="about">
      <div className="section__head reveal">
        <div>
          <span className="label index"><b>●</b> {L.kicker}</span>
          <h2>{L.title}</h2>
        </div>
        <p>{L.lead}</p>
      </div>

      <div className="about__steps reveal">
        {L.steps.map(([h, p], i) => (
          <div key={h}>
            <span className="x">0{i + 1}</span>
            <h3>{h}</h3>
            <p>{p}</p>
          </div>
        ))}
      </div>

      <div className="about__grid reveal">
        <div className="about__card about__card--warn">
          <div className="label" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
            <Icon name="alert" size={14} /> {L.notTitle}
          </div>
          <p>{L.not}</p>
        </div>
        <div className="about__card">
          <div className="label">{L.howTitle}</div>
          <p>{L.how}</p>
          {BOT && (
            <p style={{ marginTop: 10 }}>
              <span className="muted">{L.contact}: </span>
              <a href={`https://t.me/${BOT}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", fontWeight: 500 }}>
                {L.bot} @{BOT}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}