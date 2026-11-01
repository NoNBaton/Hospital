"use client";

import { useApp } from "@/components/AppContext";
import { BookingsList } from "@/components/Sections";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function BookingsPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("my_title")} sub={`${t("sms_remind")} — SMS. ${t("bk_fee")}: ${t("bk_free")}.`} />
      <PageBody>
        <BookingsList />
        <Extra page="bookings" />
      </PageBody>
    </>
  );
}