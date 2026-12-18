"use client";

import { useState } from "react";

type Stats = {
  users: { total: number; today: number; week: number; month: number; paid: number };
  analyses: { total: number; thisMonth: number };
  perDay: { day: string; n: number }[];
  recent: { email: string; name: string; createdAt: string; paid: boolean; analyses: number }[];
  partners: { id: string; match: string; until: string }[];
};

export default function Panel() {
  const [key, setKey] = useState("");
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [match, setMatch] = useState("");
  const [until, setUntil] = useState("");

  async function api(method: string, url: string, body?: object) {
    return fetch(url, {
      method,
      headers: { "x-admin-key": key, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  }

  async function load() {
    setErr("");
    const r = await api("GET", "/api/panel/stats");
    if (!r.ok) {
      setS(null);
      return setErr(r.status === 429 ? "Слишком много попыток. Подождите 10 минут." : "Неверный ключ.");
    }
    setS((await r.json()) as Stats);
  }

  async function addPartner() {
    const r = await api("POST", "/api/panel/partners", { match, until });
    if (!r.ok) return setErr("Название: минимум 4 символа, и нужна дата.");
    setMatch("");
    setUntil("");
    load();
  }

  async function delPartner(id: string) {
    await api("DELETE", "/api/panel/partners", { id });
    load();
  }

  const card = { border: "1px solid var(--line, #8884)", borderRadius: 12, padding: 16 } as const;
  const max = Math.max(1, ...(s?.perDay.map((d) => d.n) ?? [1]));

  return (
    <div className="wrap" style={{ padding: "32px 0", display: "grid", gap: 24 }}>
      <h1 style={{ fontSize: 28 }}>Панель администратора</h1>

      {!s && (
        <div style={{ ...card, display: "grid", gap: 12, maxWidth: 420 }}>
          <label className="field">
            <span className="label">Ключ администратора</span>
            <input className="input" type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" />
          </label>
          <button className="btn btn--accent" onClick={load} disabled={!key}>Войти</button>
        </div>
      )}
      {err && <div className="err" role="alert">{err}</div>}

      {s && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {[
              ["Пользователей", s.users.total],
              ["Сегодня", s.users.today],
              ["За 7 дней", s.users.week],
              ["За 30 дней", s.users.month],
              ["С подпиской", s.users.paid],
              ["Анализов всего", s.analyses.total],
              ["Анализов в этом месяце", s.analyses.thisMonth],
            ].map(([k, v]) => (
              <div key={k as string} style={card}>
                <div className="muted" style={{ fontSize: 13 }}>{k}</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={card}>
            <h3 style={{ marginBottom: 12 }}>Регистрации за 14 дней</h3>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100 }}>
              {s.perDay.map((d) => (
                <div key={d.day} title={`${d.day}: ${d.n}`} style={{ flex: 1, textAlign: "center", fontSize: 11 }}>
                  <div style={{ height: Math.max(2, (d.n / max) * 80), background: "var(--accent, #0a7)", borderRadius: 4 }} />
                  {d.n}
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...card, overflowX: "auto" }}>
            <h3 style={{ marginBottom: 12 }}>Последние пользователи</h3>
            <table style={{ width: "100%", fontSize: 14, borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left" }}>
                  <th>Email</th><th>Имя</th><th>Дата</th><th>Подписка</th><th>Анализов</th>
                </tr>
              </thead>
              <tbody>
                {s.recent.map((u) => (
                  <tr key={u.email}>
                    <td>{u.email}</td>
                    <td>{u.name}</td>
                    <td>{u.createdAt.slice(0, 10)}</td>
                    <td>{u.paid ? "да" : "нет"}</td>
                    <td>{u.analyses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ ...card, display: "grid", gap: 12 }}>
            <h3>Партнёрские клиники («Рекомендуем»)</h3>
            {s.partners.length === 0 && <div className="muted">Пока нет.</div>}
            {s.partners.map((p) => (
              <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
                <span>{p.match} · до {p.until.slice(0, 10)}</span>
                <button className="btn btn--sm btn--ghost" onClick={() => delPartner(p.id)}>Удалить</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input className="input" placeholder="Название или id клиники" value={match} onChange={(e) => setMatch(e.target.value)} />
              <input className="input" type="date" value={until} onChange={(e) => setUntil(e.target.value)} />
              <button className="btn btn--accent" onClick={addPartner}>Добавить</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}   