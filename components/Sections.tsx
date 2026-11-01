"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "./AppContext";
import { usePlaces } from "./PlacesContext";
import { useBookings } from "./BookingsContext";
import Finder from "./Finder";
import BookingModal, { type Booking } from "./BookingModal";
import BookingCard from "./BookingCard";
import Recommended from "./Recommended";
import AnalysisBlock from "./AnalysisBlock";
import Icon from "./Icon";
import type { Place, Specialty } from "@/lib/geo";

function goFind(router: ReturnType<typeof useRouter>) {
  const el = document.getElementById("find");
  if (el) el.scrollIntoView({ behavior: "smooth" });
  else router.push("/find");
}

export function FindSection() {
  const P = usePlaces();
  const { saveBookings } = useBookings();
  const [bookingFor, setBookingFor] = useState<Place | null>(null);
  return (
    <>
      <Finder
        loc={P.loc}
        locating={P.locating}
        locError={P.locError}
        radius={P.radius}
        setRadius={P.setRadius}
        filters={P.filters}
        setFilters={P.setFilters}
        places={P.places}
        placesState={P.placesState}
        reloadPlaces={P.reload}
        selected={P.selected}
        select={P.select}
        mode={P.mode}
        setMode={P.setMode}
        route={P.route}
        routeState={P.routeState}
        onLocate={P.locate}
        onPick={P.pick}
        onBook={(p) => setBookingFor(p)}
        displayName={P.displayName}
      />
      {bookingFor && (
        <BookingModal
          place={bookingFor}
          placeName={P.displayName(bookingFor)}
          initialSpec={P.prefSpec}
          onClose={() => setBookingFor(null)}
          onBooked={(b) => saveBookings((all) => [b, ...all])}
        />
      )}
    </>
  );
}

export function RecoSection() {
  const router = useRouter();
  const P = usePlaces();
  const { saveBookings } = useBookings();
  const [bookingFor, setBookingFor] = useState<Place | null>(null);
  return (
    <>
      <Recommended
        places={P.places}
        displayName={P.displayName}
        onBook={(p) => setBookingFor(p)}
        onShow={(p) => {
          P.setSelected(p);
          goFind(router);
        }}
      />
      {bookingFor && (
        <BookingModal
          place={bookingFor}
          placeName={P.displayName(bookingFor)}
          initialSpec={P.prefSpec}
          onClose={() => setBookingFor(null)}
          onBooked={(b) => saveBookings((all) => [b, ...all])}
        />
      )}
    </>
  );
}

export function AnalysisSection() {
  const router = useRouter();
  const P = usePlaces();
  function findDoctor(s: Specialty) {
    P.setPrefSpec(s);
    P.setFilters({ kind: s === "dentist" ? "dentist" : "clinic", open: false, emergency: false, q: "" });
    goFind(router);
  }
  return <AnalysisBlock onFindDoctor={findDoctor} />;
}

export function BookingsList() {
  const { t } = useApp();
  const router = useRouter();
  const P = usePlaces();
  const { bookings, saveBookings } = useBookings();
  const [now, setNow] = useState<Date | null>(null);

  // Таймер живёт только здесь, чтобы не перерисовывать всю страницу каждую секунду
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  function routeTo(b: Booking) {
    const existing = P.raw.find((p) => p.id === b.placeId);
    P.setSelected(
      existing ?? {
        id: b.placeId, kind: "clinic", lat: b.lat, lon: b.lon, name: b.placeName, names: {},
        address: b.address, phone: null, website: null, hours: null, emergency: false, speciality: null,
      },
    );
    goFind(router);
  }

  if (bookings.length === 0) {
    return (
      <div className="empty">
        <Icon name="calendar" size={20} />
        {t("my_empty")}
      </div>
    );
  }
  return (
    <div className="bookings">
      {[...bookings]
        .sort((a, b) => +new Date(b.at) - +new Date(a.at))
        .map((b) => (
          <BookingCard
            key={b.id}
            b={b}
            now={now}
            onRoute={() => routeTo(b)}
            onCancel={() => saveBookings((all) => all.map((x) => (x.id === b.id ? { ...x, status: "cancelled" } : x)))}
          />
        ))}
    </div>
  );
}