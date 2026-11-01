"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/AppContext";
import { usePlaces } from "@/components/PlacesContext";
import { KIND_KEY } from "@/components/Finder";
import { AnalysisSection, BookingsList, FindSection } from "@/components/Sections";
import RecoDoctors from "@/components/RecoDoctors";
import FamilyPanel from "@/components/FamilyPanel";
import Partners from "@/components/Partners";
import Reviews from "@/components/Reviews";
import Icon from "@/components/Icon";
import { fmtDist } from "@/lib/format";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="mono num" style={{ fontSize: 22 }}>
      {now ? now.toLocaleTimeString("ru-RU", { hour12: false }) : "--:--:--"}
    </span>
  );
}

function Head({ n, title, sub }: { n: string; title: string; sub?: string }) {
  return (
    <div className="section__head">
      <div>
        <span className="label index"><b>{n}</b> {title}</span>
        <h2>{title}</h2>
      </div>
      {sub && <p>{sub}</p>}
    </div>
  );
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function HomePage() {
  const { t, lang } = useApp();
  const P = usePlaces();
  const { loc, locating, radius, source, placesState, raw, nearestAny } = P;

  const locLabel = !loc
    ? t("loc_idle")
    : locating
      ? t("loc_locating")
      : loc.source === "default"
        ? t("loc_default")
        : loc.label || `${loc.lat.toFixed(4)}, ${loc.lon.toFixed(4)}`;
  const locSrc =
    loc?.source === "gps"
      ? `${t("loc_gps")}${loc.accuracy ? ` · ${t("loc_accuracy")} ±${Math.round(loc.accuracy)} ${t("m")}` : ""}`
      : loc?.source === "search"
        ? t("loc_search")
        : loc?.source === "map"
          ? t("loc_map")
          : "";

  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__main">
            <span className="label index">
              <b>●</b> {t("hero_kicker")}
            </span>
            <h1>{t("hero_title")}</h1>
            <p className="hero__sub">{t("hero_sub")}</p>
            <div className="hero__cta">
              <button
                className="btn btn--primary"
                onClick={() => {
                  P.locate();
                  scrollTo("find");
                }}
              >
                {locating ? <Icon name="spinner" className="spin" /> : <Icon name="locate" />} {t("btn_locate")}
              </button>
              <button
                className="btn btn--sos"
                onClick={() => {
                  P.startSos();
                  scrollTo("find");
                }}
              >
                <Icon name="sos" /> {t("btn_sos")}
              </button>
              <a className="btn" href="#analysis">
                <Icon name="doc" /> {t("btn_analyze")}
              </a>
            </div>
          </div>
          <div className="hero__side">
            <div className="stat">
              <span className="label">{t("st_location")}</span>
              <span className="stat__v">
                {locLabel}
                {locSrc && <span className="muted mono" style={{ display: "block", fontSize: 12 }}>{locSrc}</span>}
              </span>
            </div>
            <div className="stat">
              <span className="label">{t("st_found")}</span>
              <span className="stat__v">
                <strong className="num">{placesState === "ok" ? raw.length : "—"}</strong>{" "}
                <span className="muted">{t("st_objects")} · {radius / 1000} {t("km")}</span>
              </span>
            </div>
            <div className="stat">
              <span className="label">{t("st_nearest")}</span>
              <span className="stat__v">
                {nearestAny ? (
                  <button
                    onClick={() => {
                      P.setSelected(nearestAny.p);
                      scrollTo("find");
                    }}
                    style={{ all: "unset", cursor: "pointer" }}
                  >
                    <span style={{ fontWeight: 600 }}>{P.displayName(nearestAny.p)}</span>
                    <span className="muted mono" style={{ display: "block", fontSize: 12 }}>
                      {t(KIND_KEY[nearestAny.p.kind])} · {fmtDist(lang, nearestAny.d)} →
                    </span>
                  </button>
                ) : (
                  "—"
                )}
              </span>
            </div>
            <div className="stat">
              <span className="label">{t("st_source")}</span>
              <span className="stat__v mono" style={{ fontSize: 13 }}>
                OpenStreetMap{source ? ` · ${source}` : ""}
                <br />
                OSRM · Nominatim
              </span>
            </div>
            <div className="stat__clock">
              <span className="label live">Live</span>
              <Clock />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="find">
        <div className="wrap">
          <Head n="01" title={t("nav_find")} sub={t("find_sub")} />
          <FindSection />
        </div>
      </section>

      <section className="section section--tint" id="recommended">
        <div className="wrap">
          <Head n="★" title={t("nav_reco")} sub={t("an_disclaimer")} />
          <RecoDoctors />
        </div>
      </section>

      <section className="section" id="analysis">
        <div className="wrap">
          <Head n="02" title={t("an_title")} sub={t("an_sub")} />
          <AnalysisSection />
        </div>
      </section>

      <section className="section section--tint" id="bookings">
        <div className="wrap">
          <Head n="03" title={t("my_title")} sub={`${t("sms_remind")} — SMS. ${t("bk_fee")}: ${t("bk_free")}.`} />
          <BookingsList />
        </div>
      </section>

      <section className="section" id="family">
        <div className="wrap">
          <Head n="04" title={t("nav_family")} sub={t("an_disclaimer")} />
          <FamilyPanel />
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap">
          <Head n="05" title={t("nd_title")} sub={t("an_disclaimer")} />
          <div className="nd">
            {(["nd_1", "nd_2", "nd_3", "nd_4"] as const).map((k, i) => (
              <div key={k}>
                <span className="x">✕ 0{i + 1}</span>
                <p>{t(k)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="partners">
        <div className="wrap">
          <Head n="06" title={t("nav_partners")} sub={t("pt_sub")} />
          <Partners />
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap">
          <Reviews />
        </div>
      </section>
    </>
  );
}