"use client";

import { useApp } from "./AppContext";

type Page = "find" | "recommended" | "analysis" | "bookings" | "family" | "partners";
type Item = [string, string];

const T: Record<"uz" | "ru" | "en", { title: string; pages: Record<Page, Item[]> }> = {
  uz: {
    title: "Foydali bilish",
    pages: {
      find: [
        ["Radiusni sozlang", "Yaqin atrofda hech narsa topilmasa, radiusni 5–8 km ga kattalashtiring."],
        ["Xaritadan nuqta tanlang", "Xaritani bosib boshqa joydan qidirishingiz mumkin: masalan, uy yoki ish joyi yaqinida."],
        ["Shoshilinch holat", "Og'ir ahvolda kutmang: 103 ga qo'ng'iroq qiling. SOS tugmasi eng yaqin shifoxonaga yo'l ko'rsatadi."],
      ],
      recommended: [
        ["Bu reklama", "«Tavsiya · hamkor» belgisi bor klinikalar joylashtirish uchun haq to'laydi."],
        ["Ro'yxat halol", "Yaqinlik bo'yicha tartib saqlanadi, «Eng yaqini» hamkorlikdan qat'i nazar hisoblanadi."],
        ["Hammasini solishtiring", "Hamkor bo'lmagan klinikalarni «Shifoxonalar» sahifasida ko'ring."],
      ],
      analysis: [
        ["Aniq surat", "Blankni tekis joyda, yorug'likda va butunlay kadrga oling."],
        ["Bu tashxis emas", "Natija tushuntirish uchun. Dori va dozani faqat shifokor belgilaydi."],
        ["Limit", "Bepul tarifda oyiga 1 ta tahlil, «Oila» obunasida cheklovsiz. Namunalar limitga kirmaydi."],
      ],
      bookings: [
        ["Eslatmalar", "Qabuldan 1 soat oldin brauzer, SMS va Telegram orqali eslatamiz."],
        ["Telegram", "Yozilgandan keyin botda Start bosing: eslatmalar Telegramga ham keladi."],
        ["Saqlash", "Yozuvlar shu brauzerda saqlanadi. Boshqa qurilmada ko'rinmaydi."],
      ],
      family: [
        ["Dinamika", "Bir ko'rsatkichning bir necha tahlildagi o'zgarishini grafikda ko'rasiz."],
        ["Takroriy tahlil", "Oxirgi tahlildan 90 kun o'tgach takror topshirish eslatiladi."],
        ["Maxfiylik", "Serverda faqat raqamli ko'rsatkichlar saqlanadi, blank rasmi saqlanmaydi."],
      ],
      partners: [
        ["Faqat kelgan bemor", "Komissiya faqat qabulga kelgan bemor uchun olinadi."],
        ["Hamkor joylashtirish", "Belgi bilan ajratilgan joylashtirish oylik to'lov bilan beriladi."],
        ["Kalkulyator", "Raqamlar taxminiy, shartnomada aniqlashtiriladi."],
      ],
    },
  },
  ru: {
    title: "Полезно знать",
    pages: {
      find: [
        ["Настройте радиус", "Если рядом ничего нет, увеличьте радиус до 5–8 км."],
        ["Выберите точку на карте", "Нажмите на карту, чтобы искать от другого места: например, рядом с домом или работой."],
        ["Срочная ситуация", "При тяжёлом состоянии не ждите: звоните 103. Кнопка SOS построит путь до ближайшей больницы."],
      ],
      recommended: [
        ["Это реклама", "Клиники с пометкой «Рекомендуем · партнёр» платят за размещение."],
        ["Список честный", "Порядок по расстоянию сохраняется, «Ближайшая» считается независимо от партнёрства."],
        ["Сравните со всеми", "Клиники без партнёрства смотрите на странице «Больницы»."],
      ],
      analysis: [
        ["Чёткое фото", "Снимайте бланк на ровной поверхности, при свете и целиком."],
        ["Это не диагноз", "Результат нужен для понимания. Лекарства и дозы назначает только врач."],
        ["Лимит", "Бесплатно 1 расшифровка в месяц, с подпиской «Семья» без ограничений. Примеры в лимит не входят."],
      ],
      bookings: [
        ["Напоминания", "За час до приёма напомним в браузере, по SMS и в Telegram."],
        ["Telegram", "После записи нажмите Start в боте: напоминания придут и в Telegram."],
        ["Хранение", "Записи хранятся в этом браузере и не видны на другом устройстве."],
      ],
      family: [
        ["Динамика", "Изменение одного показателя по нескольким анализам видно на графике."],
        ["Повторная сдача", "Через 90 дней после последнего анализа напомним сдать его снова."],
        ["Приватность", "На сервере хранятся только числа, фото бланков не сохраняются."],
      ],
      partners: [
        ["Только пришедшие", "Комиссия берётся только за пациента, который пришёл на приём."],
        ["Партнёрское размещение", "Размещение с пометкой оформляется ежемесячной оплатой."],
        ["Калькулятор", "Цифры ориентировочные и уточняются в договоре."],
      ],
    },
  },
  en: {
    title: "Good to know",
    pages: {
      find: [
        ["Adjust the radius", "If nothing is nearby, increase the radius to 5–8 km."],
        ["Pick a point on the map", "Click the map to search from another place, e.g. near home or work."],
        ["Emergency", "In a serious situation don't wait: call 103. The SOS button routes you to the nearest hospital."],
      ],
      recommended: [
        ["This is advertising", "Clinics marked “Recommended · partner” pay for placement."],
        ["The list stays fair", "Distance order is kept, and “Nearest” is calculated regardless of partnership."],
        ["Compare with all", "See non-partner clinics on the Hospitals page."],
      ],
      analysis: [
        ["A clear photo", "Shoot the report on a flat surface, in good light and fully in frame."],
        ["Not a diagnosis", "The result is for understanding. Only a doctor prescribes medicine and doses."],
        ["Limit", "The free plan includes 1 report per month, Family is unlimited. Samples don't count."],
      ],
      bookings: [
        ["Reminders", "We remind you an hour before by browser, SMS and Telegram."],
        ["Telegram", "After booking press Start in the bot to get reminders in Telegram too."],
        ["Storage", "Bookings are stored in this browser and aren't visible on another device."],
      ],
      family: [
        ["Trends", "See how one value changes across several reports on a chart."],
        ["Retest", "We remind you to retest 90 days after the last report."],
        ["Privacy", "Only numbers are stored on the server, report photos are not saved."],
      ],
      partners: [
        ["Only patients who show up", "Commission is charged only for patients who attend."],
        ["Partner placement", "Labelled placement is arranged with a monthly fee."],
        ["Calculator", "Figures are estimates and are confirmed in the contract."],
      ],
    },
  },
};

export default function Extra({ page }: { page: Page }) {
  const { lang } = useApp();
  const L = T[lang];
  return (
    <div className="extra">
      <h3>{L.title}</h3>
      <div className="extra__grid">
        {L.pages[page].map(([h, p]) => (
          <div key={h} className="extra__item">
            <b>{h}</b>
            <p>{p}</p>
          </div>
        ))}
      </div>
    </div>
  );
}