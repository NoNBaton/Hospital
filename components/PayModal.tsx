"use client";

import { useEffect, useState } from "react";
import { useApp } from "./AppContext";
import Icon from "./Icon";
import { fmtSum } from "@/lib/format";
import { FAMILY_PRICE } from "@/lib/pricing";

export type PayMethod = "card" | "payme" | "click";

const TXT = {
  uz: {
    title: "«Oila» obunasi", period: "30 kun", method: "To'lov usuli", card: "Karta", number: "Karta raqami",
    exp: "Muddati", cvc: "CVC", pay: "To'lash", total: "Jami", processing: "To'lov amalga oshirilmoqda…",
    redirect: "Haqiqiy rejimda sizni Payme/Click sahifasiga o'tkazamiz. Demo: pul yechilmaydi.",
    demo: "Demo to'lov: pul yechilmaydi, karta ma'lumotlari hech qayerga yuborilmaydi. Istalgan raqam ishlaydi.",
    bad: "Karta ma'lumotlarini to'liq kiriting.", ok: "To'lov o'tdi", okSub: "«Oila» obunasi yoqildi.", done: "Tayyor",
    e_net: "Xatolik. Qayta urinib ko'ring.", e_payments_required: "To'lov hali ulanmagan.",
  },
  ru: {
    title: "Подписка «Семья»", period: "30 дней", method: "Способ оплаты", card: "Карта", number: "Номер карты",
    exp: "Срок", cvc: "CVC", pay: "Оплатить", total: "Итого", processing: "Проводим платёж…",
    redirect: "В боевом режиме вас перенаправит на страницу Payme/Click. Демо: деньги не списываются.",
    demo: "Демо-оплата: деньги не списываются, данные карты никуда не отправляются. Подойдёт любой номер.",
    bad: "Заполните данные карты полностью.", ok: "Оплата прошла", okSub: "Подписка «Семья» включена.", done: "Готово",
    e_net: "Ошибка. Попробуйте ещё раз.", e_payments_required: "Оплата ещё не подключена.",
  },
  en: {
    title: "Family plan", period: "30 days", method: "Payment method", card: "Card", number: "Card number",
    exp: "Expiry", cvc: "CVC", pay: "Pay", total: "Total", processing: "Processing payment…",
    redirect: "In live mode you will be sent to the Payme/Click page. Demo: nothing is charged.",
    demo: "Demo payment: nothing is charged and card data is not sent anywhere. Any number works.",
    bad: "Fill in the card details.", ok: "Payment successful", okSub: "Family plan is on.", done: "Done",
    e_net: "Something went wrong. Try again.", e_payments_required: "Payment is not connected yet.",
  },
} as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function PayModal({
  onClose,
  onPay,
}: {
  onClose: () => void;
  onPay: (m: PayMethod) => Promise<string | null>;
}) {
  const { lang } = useApp();
  const L = TXT[lang];
  const [method, setMethod] = useState<PayMethod>("card");
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [busy, onClose]);

  const fmtNum = (d: string) => d.replace(/(\d{4})(?=\d)/g, "$1 ");
  const fmtExp = (d: string) => (d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
  const month = Number(exp.slice(0, 2));
  const cardOk = num.length === 16 && exp.length === 4 && month >= 1 && month <= 12 && cvc.length === 3;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (method === "card" && !cardOk) return setErr(L.bad);
    setErr(null);
    setBusy(true);
    await sleep(1600); // имитация обработки платежа
    const e2 = await onPay(method);
    setBusy(false);
    if (e2) return setErr((L as Record<string, string>)[`e_${e2}`] ?? L.e_net);
    setPaid(true);
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={() => !busy && onClose()}>
      <div className="modal__box" style={{ width: "min(440px, 100%)" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <h3 style={{ fontSize: 22 }}>{L.title}</h3>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{L.period}</div>
          </div>
          <button className="icon-btn" onClick={onClose} disabled={busy} aria-label="close">
            <Icon name="close" />
          </button>
        </div>

        {paid ? (
          <div className="modal__body" style={{ justifyItems: "center", textAlign: "center", padding: "32px 20px" }}>
            <span className="pm__ok"><Icon name="check" size={26} /></span>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{L.ok}</div>
            <div className="muted">{L.okSub}</div>
            <button className="btn btn--accent" onClick={onClose} style={{ marginTop: 8 }}>{L.done}</button>
          </div>
        ) : (
          <form className="modal__body" onSubmit={submit}>
            <div className="field">
              <span className="label">{L.method}</span>
              <div className="chips">
                {(["card", "payme", "click"] as PayMethod[]).map((m) => (
                  <button type="button" key={m} className="chip" aria-pressed={method === m} onClick={() => setMethod(m)} disabled={busy}>
                    {m === "card" ? L.card : m === "payme" ? "Payme" : "Click"}
                  </button>
                ))}
              </div>
            </div>

            {method === "card" ? (
              <>
                <label className="field">
                  <span className="label">{L.number}</span>
                  <input
                    className="input mono"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="8600 0000 0000 0000"
                    value={fmtNum(num)}
                    onChange={(e) => setNum(e.target.value.replace(/\D/g, "").slice(0, 16))}
                    disabled={busy}
                  />
                </label>
                <div className="grid2">
                  <label className="field">
                    <span className="label">{L.exp}</span>
                    <input className="input mono" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={fmtExp(exp)} onChange={(e) => setExp(e.target.value.replace(/\D/g, "").slice(0, 4))} disabled={busy} />
                  </label>
                  <label className="field">
                    <span className="label">{L.cvc}</span>
                    <input className="input mono" inputMode="numeric" type="password" autoComplete="off" placeholder="•••" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 3))} disabled={busy} />
                  </label>
                </div>
              </>
            ) : (
              <div className="muted" style={{ fontSize: 13 }}>{L.redirect}</div>
            )}

            <div className="sum">
              <div>
                <span>{L.total}</span>
                <b className="num">{fmtSum(FAMILY_PRICE)} so'm</b>
              </div>
            </div>
            <div className="muted" style={{ fontSize: 12.5 }}>{L.demo}</div>
            {err && <div className="err" role="alert">{err}</div>}

            <button className="btn btn--accent" type="submit" disabled={busy} style={{ height: 46 }}>
              {busy ? (
                <>
                  <Icon name="spinner" className="spin" /> {L.processing}
                </>
              ) : (
                <>
                  {L.pay} · {fmtSum(FAMILY_PRICE)} so'm
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}