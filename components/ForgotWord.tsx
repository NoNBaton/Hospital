"use client";

import { useState } from "react";

const TXT = {
  uz: {
    link: "Maxfiy so'zni unutdingizmi?", send: "Emailga kod yuborish", code: "Emaildagi kod",
    word: "Yangi maxfiy so'z", save: "Saqlash", done: "Saqlandi. Endi yuqorida yangi so'zni kiriting.",
    sent: "Agar akkaunt bo'lsa, kod yuborildi. Spam papkasini ham tekshiring.",
    bad_code: "Kod noto'g'ri yoki eskirgan.", bad_word: "Kamida 3 ta belgi.",
    too_many: "Biroz kutib, qayta urining.", err: "Xatolik. Qayta urinib ko'ring.",
  },
  ru: {
    link: "Забыли секретное слово?", send: "Отправить код на email", code: "Код из письма",
    word: "Новое секретное слово", save: "Сохранить", done: "Сохранено. Теперь введите новое слово выше.",
    sent: "Если такой аккаунт есть, код отправлен. Проверьте и «Спам».",
    bad_code: "Код неверный или устарел.", bad_word: "Минимум 3 символа.",
    too_many: "Подождите и попробуйте позже.", err: "Ошибка. Попробуйте ещё раз.",
  },
  en: {
    link: "Forgot your secret word?", send: "Email me a code", code: "Code from the email",
    word: "New secret word", save: "Save", done: "Saved. Now enter the new word above.",
    sent: "If the account exists, a code was sent. Check spam too.",
    bad_code: "The code is wrong or expired.", bad_word: "At least 3 characters.",
    too_many: "Please wait and try again.", err: "Something went wrong. Try again.",
  },
};

export default function ForgotWord({ email, lang }: { email: string; lang: "uz" | "ru" | "en" }) {
  const L = TXT[lang];
  const [step, setStep] = useState<"closed" | "email" | "code" | "done">("closed");
  const [code, setCode] = useState("");
  const [word, setWord] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(body: object, next: "code" | "done") {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/auth/word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (r.ok) {
        setStep(next);
        setMsg(next === "code" ? L.sent : L.done);
      } else {
        const j = (await r.json().catch(() => ({}))) as { error?: string };
        setMsg((L as Record<string, string>)[j.error ?? ""] ?? L.err);
      }
    } catch {
      setMsg(L.err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal__body">
      {step === "closed" && (
        <button type="button" className="btn btn--sm btn--ghost" onClick={() => setStep("email")}>{L.link}</button>
      )}
      {step === "email" && (
        <button type="button" className="btn" disabled={busy || !email} onClick={() => post({ email }, "code")}>{L.send}</button>
      )}
      {step === "code" && (
        <>
          <label className="field">
            <span className="label">{L.code}</span>
            <input className="input" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <label className="field">
            <span className="label">{L.word}</span>
            <input className="input" maxLength={40} value={word} onChange={(e) => setWord(e.target.value)} />
          </label>
          <button type="button" className="btn btn--accent" disabled={busy || code.length !== 6} onClick={() => post({ email, code, secretWord: word }, "done")}>{L.save}</button>
        </>
      )}
      {msg && <div className="muted" role="status">{msg}</div>}
    </div>
  );
}