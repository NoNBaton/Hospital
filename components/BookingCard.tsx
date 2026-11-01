"use client";

import { useApp } from "./AppContext";
import { Barcode, type Booking } from "./BookingModal";
import Icon from "./Icon";
import { specKey } from "@/lib/geo";
import { fmtDate, fmtTime } from "@/lib/format";

export default function BookingCard({
  b,
  now,
  onRoute,
  onCancel,
}: {
  b: Booking;
  now: Date | null;
  onRoute: () => void;
  onCancel: () => void;
}) {
  const { t, lang } = useApp();
  const at = new Date(b.at);
  const left = now ? at.getTime() - now.getTime() : 0;
  const past = left <= 0;
  const off = b.status === "cancelled" || past;
  const d = Math.floor(left / 86400000);
  const h = Math.floor((left % 86400000) / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return (
    <div className={`ticket${off ? " ticket--off" : ""}`}>
      <div className="ticket__top">
        <div>
          <div className="label">{t("bk_ticket")}</div>
          <div className="ticket__code">{b.code}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="ticket__when">{fmtTime(lang, at)}</div>
          <div className="muted" style={{ fontSize: 13 }}>{fmtDate(lang, at, { weekday: "short", day: "numeric", month: "short" })}</div>
        </div>
      </div>
      <div>
        <div style={{ fontWeight: 600 }}>{b.placeName}</div>
        <div className="muted" style={{ fontSize: 13 }}>
          {t(specKey(b.spec))} · {b.pay === "online" ? t("paid_demo") : t("pay_at_clinic")}
        </div>
      </div>
      <div className="ticket__count num">
        {b.status === "cancelled"
          ? t("my_cancelled")
          : past
            ? t("my_past")
            : `${d > 0 ? `${d}d ` : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")} ${t("my_left")}`}
      </div>
      <Barcode code={b.code} />
      {!off && (
        <div className="route__actions">
          <button className="btn btn--sm" onClick={onRoute}>
            <Icon name="route" /> {t("my_route")}
          </button>
          <button className="btn btn--sm btn--ghost" onClick={onCancel}>
            {t("my_cancel")}
          </button>
        </div>
      )}
    </div>
  );
}