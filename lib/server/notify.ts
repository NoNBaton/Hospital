import nodemailer from "nodemailer";

/** Уведомление владельцу: Telegram, а если не вышло, то email. Никогда не бросает ошибку. */
export async function notifyAdmin(text: string) {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat = process.env.ADMIN_TG_CHAT_ID;
    if (token && chat) {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text }),
      });
      if (r.ok) return;
    }
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const mail = nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await mail.sendMail({
        from: `"Navbat-free" <${process.env.SMTP_USER}>`,
        to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
        subject: "Navbat-free: уведомление",
        text,
      });
    }
  } catch (e) {
    console.error("notify failed:", e instanceof Error ? e.message : "error");
  }
}