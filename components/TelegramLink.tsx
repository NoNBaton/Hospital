"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "./AppContext";
import Icon from "./Icon";
import { tgEnabled, tgLink, tgSend, tgToken, tgWaitLink } from "@/lib/telegramClient";

const TXT = {
  uz: { btn: "Telegram orqali eslatma olish", wait: "Botda Start tugmasini bosing…", ok: "Telegram ulandi", fail: "Ulanmadi. Qayta urinib ko'ring" },
  ru: { btn: "Получать напоминания в Telegram", wait: "Нажмите Start в боте…", ok: "Telegram подключён", fail: "Не удалось подключить. Попробуйте ещё раз" },
  en: { btn: "Get reminders in Telegram", wait: "Press Start in the bot…", ok: "Telegram connected", fail: "Couldn't connect. Try again" },
} as const;

type Props = { code: string; confirmText: string };

export default function TelegramLink({ code, confirmText }: Props) {
  const { lang } = useApp();
  const L = TXT[lang];
  const [state, setState] = useState<"idle" | "wait" | "ok" | "fail">("idle");
  const ctl = useRef<AbortController | null>(null);

  useEffect(() => {
    if (tgToken(code)) setState("ok");
    return () => ctl.current?.abort();
  }, [code]);

  if (!tgEnabled()) return null;

  async function start() {
    window.open(tgLink(code), "_blank", "noopener");
    setState("wait");
    ctl.current?.abort();
    ctl.current = new AbortController();
    const ok = await tgWaitLink(code, ctl.current.signal);
    if (ctl.current.signal.aborted) return;
    if (ok) {
      setState("ok");
      tgSend(code, confirmText); // подтверждение записи
    } else {
      setState("fail");
    }
  }

  if (state === "ok") {
    return (
      <div className="tg-link tg-link--ok">
        <Icon name="check" size={14} /> {L.ok}
      </div>
    );
  }
  return (
    <div className="tg-link">
      <button type="button" className="btn" onClick={start} disabled={state === "wait"}>
        <Icon name={state === "wait" ? "spinner" : "bell"} size={14} />{" "}
        {state === "wait" ? L.wait : state === "fail" ? L.fail : L.btn}
      </button>
    </div>
  );
}