"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useApp } from "./AppContext";
import Icon from "./Icon";
import type { Entry, Member } from "@/lib/family";

export type Me = {
  user: { email: string; name: string } | null;
  plan?: { paid: boolean; until: string | null; used: number; limit: number };
  members: Member[];
  entries: Entry[];
};

type Ctx = { me: Me | null; refresh: () => Promise<void>; setMe: (m: Me) => void; openAuth: () => void };
const SessionCtx = createContext<Ctx | null>(null);

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession outside provider");
  return c;
}

const TXT = {
  uz: {
    login: "Kirish", register: "Ro'yxatdan o'tish", logout: "Chiqish", email: "Email", pass: "Parol (kamida 8 belgi)",
    name: "Ism", noAcc: "Akkaunt yo'qmi?", haveAcc: "Akkaunt bormi?", why: "Tahlillar tarixi va limit akkauntda saqlanadi.",
    e_bad_email: "Email noto'g'ri.", e_bad_password: "Parol kamida 8 belgidan iborat bo'lsin.",
    e_exists: "Bu email bilan akkaunt bor. Kiring.", e_bad_credentials: "Email yoki parol noto'g'ri.",
    e_too_many: "Juda ko'p urinish. 10 daqiqadan keyin qayta urining.", e_net: "Xatolik. Qayta urinib ko'ring.",
  },
  ru: {
    login: "Войти", register: "Регистрация", logout: "Выйти", email: "Email", pass: "Пароль (минимум 8 символов)",
    name: "Имя", noAcc: "Нет аккаунта?", haveAcc: "Уже есть аккаунт?", why: "История анализов и лимит хранятся в аккаунте.",
    e_bad_email: "Некорректный email.", e_bad_password: "Пароль должен быть не короче 8 символов.",
    e_exists: "Аккаунт с этим email уже есть. Войдите.", e_bad_credentials: "Неверный email или пароль.",
    e_too_many: "Слишком много попыток. Повторите через 10 минут.", e_net: "Ошибка. Попробуйте ещё раз.",
  },
  en: {
    login: "Log in", register: "Sign up", logout: "Log out", email: "Email", pass: "Password (min. 8 characters)",
    name: "Name", noAcc: "No account?", haveAcc: "Have an account?", why: "Report history and your limit are stored in your account.",
    e_bad_email: "Invalid email.", e_bad_password: "Password must be at least 8 characters.",
    e_exists: "An account with this email exists. Log in.", e_bad_credentials: "Wrong email or password.",
    e_too_many: "Too many attempts. Try again in 10 minutes.", e_net: "Something went wrong. Try again.",
  },
} as const;

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/me", { cache: "no-store" });
      setMe((await r.json()) as Me);
    } catch {
      setMe({ user: null, members: [], entries: [] });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SessionCtx.Provider value={{ me, refresh, setMe, openAuth: () => setOpen(true) }}>
      {children}
      {open && <AuthModal onClose={() => setOpen(false)} onDone={() => { setOpen(false); refresh(); }} />}
    </SessionCtx.Provider>
  );
}

function AuthModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const { lang } = useApp();
  const L = TXT[lang];
  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      if (r.ok) return onDone();
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      setErr((L as Record<string, string>)[`e_${j.error}`] ?? L.e_net);
    } catch {
      setErr(L.e_net);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__box" style={{ width: "min(420px, 100%)" }} onClick={(e) => e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <h3 style={{ fontSize: 22 }}>{mode === "login" ? L.login : L.register}</h3>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{L.why}</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="close">
            <Icon name="close" />
          </button>
        </div>
        <form className="modal__body" onSubmit={submit}>
          {mode === "register" && (
            <label className="field">
              <span className="label">{L.name}</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={40} />
            </label>
          )}
          <label className="field">
            <span className="label">{L.email}</span>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </label>
          <label className="field">
            <span className="label">{L.pass}</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              required
            />
          </label>
          {err && <div className="err" role="alert">{err}</div>}
          <button className="btn btn--accent" type="submit" disabled={busy} style={{ height: 44 }}>
            {busy ? <Icon name="spinner" className="spin" /> : null} {mode === "login" ? L.login : L.register}
          </button>
          <div className="muted" style={{ fontSize: 13 }}>
            {mode === "login" ? L.noAcc : L.haveAcc}{" "}
            <button type="button" style={{ all: "unset", cursor: "pointer", color: "var(--accent)", fontWeight: 500 }} onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? L.register : L.login}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Кнопка в шапке */
export function AuthBar() {
  const { lang } = useApp();
  const L = TXT[lang];
  const { me, refresh, openAuth } = useSession();
  if (!me) return null;
  if (!me.user) {
    return (
      <button className="btn btn--sm" onClick={openAuth}>
        {L.login}
      </button>
    );
  }
  return (
    <button
      className="btn btn--sm btn--ghost"
      title={me.user.email}
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        refresh();
      }}
    >
      {me.user.name.slice(0, 12)} · {L.logout}
    </button>
  );
}