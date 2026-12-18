"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppProvider, useApp } from "./AppContext";
import { AuthBar, SessionProvider } from "./SessionContext";
import { BookingsProvider, useBookings } from "./BookingsContext";
import { PlacesProvider } from "./PlacesContext";
import Icon from "./Icon";
import Splash from "./Splash";

import Animations from "./Animations";
import Logo from "./Logo";
import { LANGS } from "@/lib/i18n";
import { NAV, FOOTER_NAV } from "@/lib/nav";

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <SessionProvider>
        <BookingsProvider>
          <PlacesProvider>
            <Chrome>{children}</Chrome>
          </PlacesProvider>
        </BookingsProvider>
      </SessionProvider>
    </AppProvider>
  );
}

function Chrome({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const { active } = useBookings();
  const path = usePathname();

  return (
    <>
      <Splash />
<Animations />
      <header className="header">
        <div className="wrap header__in">
          <Link href="/" className="logo" aria-label="Navbat-free">
            <Logo />
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>
                {t(n.key)}
                {n.href === "/bookings" && active > 0 && <span className="count">{active}</span>}
              </Link>
            ))}
          </nav>
          <div className="header__tools">
            <a className="btn btn--sos btn--sm hide-sm" href="tel:103">
              <Icon name="phone" size={14} /> 103
            </a>
            <div className="seg" role="group" aria-label="Language">
              {LANGS.map((l) => (
                <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <AuthBar />
            <button className="icon-btn" onClick={toggleTheme} aria-label={t("theme")}>
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="wrap footer__in" style={{ flexWrap: "wrap", gap: 16 }}>
          <nav aria-label="Footer" style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
            {FOOTER_NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>
                {t(n.key)}
              </Link>
            ))}
          </nav>
          <span>{t("ft_data")}</span>
          <span>{t("ft_note")}</span>
        </div>
      </footer>
    </>
  );
}