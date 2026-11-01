export const NAV = [
  { href: "/find", key: "nav_find", icon: "locate" },
  { href: "/recommended", key: "nav_reco", icon: "check" },
  { href: "/analysis", key: "nav_analysis", icon: "doc" },
  { href: "/bookings", key: "nav_bookings", icon: "calendar" },
  { href: "/family", key: "nav_family", icon: "bell" },
  { href: "/partners", key: "nav_partners", icon: "flag" },
  { href: "/about", key: "nav_about", icon: "globe" },
] as const;

export const DESC: Record<"uz" | "ru" | "en", Record<string, string>> = {
  uz: {
    "/find": "Yaqin atrofdagi shifoxona, klinika va dorixonalar, xarita va marshrut.",
    "/recommended": "Hamkor klinikalar. Joylashtirish pullik ekani doim ko'rsatiladi.",
    "/analysis": "Tahlil blankini suratga oling: sodda tilda va qaysi shifokorga borish kerakligi bilan.",
    "/bookings": "Navbatsiz yozuvlaringiz, taymer va eslatmalar.",
    "/family": "Oila a'zolari tahlillari tarixi va ko'rsatkichlar dinamikasi.",
    "/partners": "Klinikalar uchun hamkorlik shartlari va kalkulyator.",
    "/about": "Loyiha haqida, qanday ishlashi va foydalanuvchilar fikri.",
  },
  ru: {
    "/find": "Больницы, клиники и аптеки рядом, карта и маршрут.",
    "/recommended": "Клиники-партнёры. Платное размещение всегда помечено.",
    "/analysis": "Сфотографируйте бланк: простым языком и с подсказкой, к какому врачу идти.",
    "/bookings": "Ваши записи без очереди, таймер и напоминания.",
    "/family": "История анализов всей семьи и динамика показателей.",
    "/partners": "Условия для клиник и калькулятор дохода.",
    "/about": "О проекте, как он работает и отзывы пользователей.",
  },
  en: {
    "/find": "Hospitals, clinics and pharmacies nearby, map and route.",
    "/recommended": "Partner clinics. Paid placement is always labelled.",
    "/analysis": "Photograph a lab report: plain words and which doctor to see.",
    "/bookings": "Your bookings without the queue, timer and reminders.",
    "/family": "Report history for the whole family and trends over time.",
    "/partners": "Terms and income calculator for clinics.",
    "/about": "About the project, how it works and user reviews.",
  },
};