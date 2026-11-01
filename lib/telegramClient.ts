import { readLS, writeLS } from "@/components/AppContext";

export const TG_BOT = process.env.NEXT_PUBLIC_TELEGRAM_BOT || "";
export const tgEnabled = () => !!TG_BOT;
export const tgLink = (code: string) => `https://t.me/${TG_BOT}?start=${code}`;

const lsKey = (code: string) => `nf_tg_${code}`;
export const tgToken = (code: string) => readLS<string | null>(lsKey(code), null);
export const tgSaveToken = (code: string, token: string) => writeLS(lsKey(code), token);

export async function tgSend(code: string, text: string): Promise<boolean> {
  const token = tgToken(code);
  if (!token) return false;
  try {
    const r = await fetch("/api/telegram/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, text }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

/** Ждёт, пока пользователь нажмёт Start в боте. Возвращает true при успехе. */
export async function tgWaitLink(code: string, signal: AbortSignal, tries = 60): Promise<boolean> {
  for (let i = 0; i < tries && !signal.aborted; i++) {
    try {
      const r = await fetch(`/api/telegram/link?code=${encodeURIComponent(code)}`, { signal });
      const j = await r.json();
      if (j.token) {
        tgSaveToken(code, j.token);
        return true;
      }
      if (j.error) return false;
    } catch {
      if (signal.aborted) return false;
    }
    await new Promise((res) => setTimeout(res, 3000));
  }
  return false;
}