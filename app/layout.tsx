  import type { Metadata, Viewport } from "next";
  import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
  import "leaflet/dist/leaflet.css";
  import "./globals.css";
  import Shell from "@/components/Shell";

  const sans = IBM_Plex_Sans({
    subsets: ["latin", "cyrillic"],
    weight: ["400", "500", "600"],
    variable: "--font-sans",
    display: "swap",
  });
  const mono = IBM_Plex_Mono({
    subsets: ["latin", "cyrillic"],
    weight: ["400", "500", "600"],
    variable: "--font-mono",
    display: "swap",
  });

  export const metadata: Metadata = {
    title: "Navbat-free — tibbiy navigator",
    description:
      "Eng yaqin shifoxonalar, marshrut, navbatsiz yozilish, SMS eslatma va tahlillarni sodda tilda tushuntirish.",
  };

  export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: "#ffffff" },
      { media: "(prefers-color-scheme: dark)", color: "#0a1424" },
    ],
  };

  // Светлая тема по умолчанию; тёмная только если пользователь выбрал её сам
  const themeScript = `try{var t=localStorage.getItem("nf_theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light";var l=localStorage.getItem("nf_lang");if(l)document.documentElement.lang=l}catch(e){document.documentElement.dataset.theme="light"}`;

  export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
      <html lang="uz" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        </head>
        <body>
          <Shell>{children}</Shell>
        </body>
      </html>
    );
  }