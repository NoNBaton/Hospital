"use client";

import { useApp } from "./AppContext";
import Icon from "./Icon";
import RecoDoctors from "./RecoDoctors";
import { isPartner } from "@/lib/partners";
import { KIND_KEY } from "./Finder";
import type { Place } from "@/lib/geo";

const TXT = {
  uz: { empty: "Yaqin atrofda tavsiya etilgan klinikalar hozircha yo'q.", note: "«Tavsiya · hamkor» belgisi bor klinikalar joylashtirish uchun haq to'laydi.", show: "Xaritada", demoTitle: "Namunaviy shifokorlar" },
  ru: { empty: "Рекомендуемых клиник рядом пока нет.", note: "Клиники с пометкой «Рекомендуем · партнёр» платят за размещение.", show: "На карте", demoTitle: "Примеры врачей" },
  en: { empty: "No recommended clinics nearby yet.", note: "Clinics marked “Recommended · partner” pay for placement.", show: "On map", demoTitle: "Sample doctors" },
} as const;

export default function Recommended({
  places,
  displayName,
  onBook,
  onShow,
}: {
  places: Place[];
  displayName: (p: Place) => string;
  onBook: (p: Place) => void;
  onShow: (p: Place) => void;
}) {
  const { t, lang } = useApp();
  const L = TXT[lang];
  const list = places.filter((p) => isPartner(p)).slice(0, 3);

  // Партнёров нет: показываем демо-врачей вместо пустой рамки
  if (!list.length) {
    return (
      <div className="reveal">
        <div className="muted" style={{ marginBottom: 6 }}>{L.empty}</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: "14px 0 14px" }}>{L.demoTitle}</h2>
        <RecoDoctors />
        <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>{L.note}</div>
      </div>
    );
  }

  return (
    <div className="reveal">
      <div className="rec">
        {list.map((p) => (
          <div key={p.id} className="rec__card">
            <div className="item__tags">
              <span className="tag tag--partner">{t("partner")}</span>
              <span className="tag">{t(KIND_KEY[p.kind])}</span>
            </div>
            <div className="rec__name">{displayName(p)}</div>
            {p.address && <div className="muted" style={{ fontSize: 13 }}>{p.address}</div>}
            <div className="route__actions" style={{ marginTop: 6 }}>
              {p.kind !== "pharmacy" && (
                <button className="btn btn--accent btn--sm" onClick={() => onBook(p)}>
                  <Icon name="calendar" /> {t("book")}
                </button>
              )}
              <button className="btn btn--sm" onClick={() => onShow(p)}>
                <Icon name="route" /> {L.show}
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>{L.note}</div>
    </div>
  );
}