"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { readLS, useApp, writeLS } from "./AppContext";
import { sendSms, smsTexts, type Booking } from "./BookingModal";
import { tgSend } from "@/lib/telegramClient";

type Ctx = { bookings: Booking[]; saveBookings: (fn: (b: Booking[]) => Booking[]) => void; active: number };
const C = createContext<Ctx | null>(null);

export function useBookings() {
  const c = useContext(C);
  if (!c) throw new Error("useBookings outside provider");
  return c;
}

export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const { t, lang } = useApp();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    setBookings(readLS<Booking[]>("nf_bookings", []));
  }, []);

  const saveBookings = useCallback((fn: (b: Booking[]) => Booking[]) => {
    setBookings((prev) => {
      const next = fn(prev);
      writeLS("nf_bookings", next);
      return next;
    });
  }, []);

  // Пока сайт открыт: за час до приёма уведомление браузера + SMS + Telegram
  useEffect(() => {
    const tick = () => {
      const n = Date.now();
      bookings.forEach((b) => {
        const at = new Date(b.at).getTime();
        if (b.status !== "active" || b.reminded || n < at - 3600_000 || n > at) return;
        const text = smsTexts(lang, t, b).remind;
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("Navbat-free", { body: text });
        }
        sendSms(b.phone, text);
        tgSend(b.code, text);
        saveBookings((all) => all.map((x) => (x.id === b.id ? { ...x, reminded: true } : x)));
      });
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [bookings, lang, t, saveBookings]);

  const active = bookings.filter((b) => b.status === "active" && new Date(b.at).getTime() > Date.now()).length;

  return <C.Provider value={{ bookings, saveBookings, active }}>{children}</C.Provider>;
}