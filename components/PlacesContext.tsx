"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useApp } from "./AppContext";
import type { Filters, Loc } from "./Finder";
import { isPartner } from "@/lib/partners";
import { haversine, openState, TASHKENT, type LatLon, type Place, type RouteMode, type RouteResult, type Specialty } from "@/lib/geo";

type State = "idle" | "loading" | "ok" | "error";

type Ctx = {
  loc: Loc | null;
  locating: boolean;
  locError: boolean;
  radius: number;
  setRadius: (r: number) => void;
  filters: Filters;
  setFilters: (f: Filters) => void;
  raw: Place[];
  source: string | null;
  placesState: State;
  places: Place[];
  nearestAny: { p: Place; d: number } | null;
  selected: Place | null;
  setSelected: (p: Place | null) => void;
  select: (id: string | null) => void;
  mode: RouteMode;
  setMode: (m: RouteMode) => void;
  route: RouteResult | null;
  routeState: State;
  reload: () => void;
  locate: () => void;
  pick: (pt: LatLon, source: Loc["source"], label?: string | null) => void;
  startSos: () => void;
  prefSpec: Specialty | null;
  setPrefSpec: (s: Specialty | null) => void;
  displayName: (p: Place) => string;
};

const C = createContext<Ctx | null>(null);

export function usePlaces() {
  const c = useContext(C);
  if (!c) throw new Error("usePlaces outside provider");
  return c;
}

const EMPTY: Filters = { kind: "all", open: false, emergency: false, q: "" };

export function PlacesProvider({ children }: { children: React.ReactNode }) {
  const { t, lang } = useApp();
  const [loc, setLoc] = useState<Loc | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState(false);
  const [radius, setRadius] = useState(3000);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [raw, setRaw] = useState<Place[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [placesState, setPlacesState] = useState<State>("idle");
  const [selected, setSelected] = useState<Place | null>(null);
  const [mode, setMode] = useState<RouteMode>("car");
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeState, setRouteState] = useState<State>("idle");
  const [prefSpec, setPrefSpec] = useState<Specialty | null>(null);
  const [sos, setSos] = useState(false);
  const [rl, setRl] = useState(0);

  const displayName = useCallback((p: Place) => p.names[lang] || p.name || t("no_name"), [lang, t]);

  const reverse = useCallback(
    async (pt: LatLon) => {
      try {
        const r = await fetch(`/api/geocode?lang=${lang}&lat=${pt.lat}&lon=${pt.lon}`);
        const d = (await r.json()) as { label?: string | null; area?: string | null };
        const label = (d.area && d.label && !d.label.includes(d.area) ? `${d.label} · ${d.area}` : d.label || d.area) || null;
        setLoc((l) => (l && l.lat === pt.lat && l.lon === pt.lon ? { ...l, label } : l));
      } catch {
        /* адрес необязателен */
      }
    },
    [lang],
  );

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setLocError(true);
      return;
    }
    setLocating(true);
    setLocError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const pt = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setLoc({ ...pt, source: "gps", accuracy: pos.coords.accuracy, label: null });
        setLocating(false);
        reverse(pt);
      },
      () => {
        setLocating(false);
        setLocError(true);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }, [reverse]);

  const pick = useCallback(
    (pt: LatLon, src: Loc["source"], label?: string | null) => {
      setLoc({ ...pt, source: src, accuracy: null, label: label ?? null });
      setLocError(false);
      if (!label) reverse(pt);
    },
    [reverse],
  );

  useEffect(() => {
    setLoc({ ...TASHKENT, source: "default", accuracy: null, label: null });
    navigator.permissions
      ?.query({ name: "geolocation" as PermissionName })
      .then((p) => p.state === "granted" && locate())
      .catch(() => {});
  }, [locate]);

  useEffect(() => {
    if (!loc) return;
    const ctrl = new AbortController();
    setPlacesState("loading");
    fetch(`/api/places?lat=${loc.lat}&lon=${loc.lon}&r=${radius}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()) as { places: Place[]; source: string };
        setRaw(d.places);
        setSource(d.source);
        setPlacesState("ok");
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setPlacesState("error");
      });
    return () => ctrl.abort();
  }, [loc?.lat, loc?.lon, radius, rl]); // eslint-disable-line react-hooks/exhaustive-deps

  // По расстоянию; платные партнёры (максимум 3) поднимаются выше и помечены
  const places = useMemo(() => {
    if (!loc) return [];
    const q = filters.q.trim().toLowerCase();
    const n = new Date();
    const byDistance = raw
      .filter((p) => filters.kind === "all" || p.kind === filters.kind)
      .filter((p) => !filters.emergency || p.emergency)
      .filter((p) => {
        if (!filters.open) return true;
        const s = openState(p.hours, n);
        return s === "open" || s === "always";
      })
      .filter(
        (p) =>
          !q ||
          [p.name, p.names.ru, p.names.uz, p.names.en, p.address, p.speciality]
            .filter(Boolean)
            .some((x) => x!.toLowerCase().includes(q)),
      )
      .map((p) => ({ p, d: haversine(loc, p) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 80)
      .map((x) => x.p);
    const boosted = byDistance.filter((p) => isPartner(p)).slice(0, 3);
    const rest = byDistance.filter((p) => !boosted.includes(p));
    return [...boosted, ...rest];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, filters, loc?.lat, loc?.lon]);

  const nearestHospital = useMemo(() => {
    if (!loc) return null;
    const hs = raw.filter((p) => p.kind === "hospital");
    const pool = hs.some((p) => p.emergency) ? hs.filter((p) => p.emergency) : hs;
    const all = pool.length ? pool : raw.filter((p) => p.kind === "clinic");
    return all.map((p) => ({ p, d: haversine(loc, p) })).sort((a, b) => a.d - b.d)[0] ?? null;
  }, [raw, loc]);

  // Настоящий ближайший по расстоянию, независимо от поднятых партнёров
  const nearestAny = useMemo(() => {
    if (!loc || !places.length) return null;
    return places.map((p) => ({ p, d: haversine(loc, p) })).sort((a, b) => a.d - b.d)[0];
  }, [places, loc]);

  const startSos = useCallback(() => {
    setSos(true);
    setFilters(EMPTY);
    if (!raw.some((p) => p.kind === "hospital") && radius < 5000) setRadius(5000);
    if (!loc || loc.source === "default") locate();
  }, [raw, radius, loc, locate]);

  useEffect(() => {
    if (!sos || placesState !== "ok" || locating) return;
    if (nearestHospital) {
      setSelected(nearestHospital.p);
      setMode("car");
    }
    setSos(false);
  }, [sos, placesState, locating, nearestHospital]);

  useEffect(() => {
    if (!selected || !loc) {
      setRoute(null);
      setRouteState("idle");
      return;
    }
    const ctrl = new AbortController();
    setRouteState("loading");
    setRoute(null);
    const qs = `fromLat=${loc.lat}&fromLon=${loc.lon}&toLat=${selected.lat}&toLon=${selected.lon}&mode=${mode}`;
    fetch(`/api/route?${qs}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        setRoute((await r.json()) as RouteResult);
        setRouteState("ok");
      })
      .catch((e) => {
        if ((e as Error).name !== "AbortError") setRouteState("error");
      });
    return () => ctrl.abort();
  }, [selected?.id, mode, loc?.lat, loc?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  const select = useCallback(
    (id: string | null) => setSelected((cur) => (id ? (raw.find((p) => p.id === id) ?? (cur?.id === id ? cur : null)) : null)),
    [raw],
  );

  return (
    <C.Provider
      value={{
        loc, locating, locError, radius, setRadius, filters, setFilters, raw, source, placesState, places,
        nearestAny, selected, setSelected, select, mode, setMode, route, routeState,
        reload: () => setRl((x) => x + 1),
        locate, pick, startSos, prefSpec, setPrefSpec, displayName,
      }}
    >
      {children}
    </C.Provider>
  );
}