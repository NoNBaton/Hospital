export const NAV = [
  { href: "/find", key: "nav_find", icon: "locate" },
  { href: "/doctors", key: "nav_doctors", icon: "check" },
  { href: "/analysis", key: "nav_analysis", icon: "doc" },
  { href: "/bookings", key: "nav_bookings", icon: "calendar" },
  { href: "/family", key: "nav_family", icon: "bell" },
] as const;

// Футер: то, чем пациент пользуется редко
export const FOOTER_NAV = [
  { href: "/recommended", key: "nav_reco" },
  { href: "/partners", key: "nav_partners" },
  { href: "/about", key: "nav_about" },
  { href: "/pricing", key: "nav_pricing" },
] as const;

export const DESC: Record<"uz" | "ru" | "en", Record<string, string>> = {
  uz: {
    "/find": "Yaqin atrofdagi shifoxona, klinika va dorixonalar, xarita va marshrut.",
    "/doctors": "Mutaxassislik va hudud bo'yicha shifokor qidirish.",
    "/analysis": "Tahlil blankini suratga oling: sodda tilda va qaysi shifokorga borish kerakligi bilan.",
    "/bookings": "Navbatsiz yozuvlaringiz, taymer va eslatmalar.",
    "/family": "Oila a'zolari tahlillari tarixi va ko'rsatkichlar dinamikasi.",
    "/recommended": "Hamkor klinikalar. Joylashtirish pullik ekani doim ko'rsatiladi.",
    "/partners": "Klinikalar uchun hamkorlik shartlari va kalkulyator.",
    "/about": "Loyiha haqida, qanday ishlashi va foydalanuvchilar fikri.",
    "/pricing": "Tariflar va bepul tahlillar limiti.",
  },
  ru: {
    "/find": "Больницы, клиники и аптеки рядом, карта и маршрут.",
    "/doctors": "Поиск врача по специальности и району.",
    "/analysis": "Сфотографируйте бланк: простым языком и с подсказкой, к какому врачу идти.",
    "/bookings": "Ваши записи без очереди, таймер и напоминания.",
    "/family": "История анализов всей семьи и динамика показателей.",
    "/recommended": "Клиники-партнёры. Платное размещение всегда помечено.",
    "/partners": "Условия для клиник и калькулятор дохода.",
    "/about": "О проекте, как он работает и отзывы пользователей.",
    "/pricing": "Тарифы и лимит бесплатных расшифровок.",
  },
  en: {
    "/find": "Hospitals, clinics and pharmacies nearby, map and route.",
    "/doctors": "Find a doctor by specialty and district.",
    "/analysis": "Photograph a lab report: plain words and which doctor to see.",
    "/bookings": "Your bookings without the queue, timer and reminders.",
    "/family": "Report history for the whole family and trends over time.",
    "/recommended": "Partner clinics. Paid placement is always labelled.",
    "/partners": "Terms and income calculator for clinics.",
    "/about": "About the project, how it works and user reviews.",
    "/pricing": "Pricing and the free scan limit.",
  },
};