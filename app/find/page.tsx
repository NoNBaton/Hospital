"use client";

import { useApp } from "@/components/AppContext";
import { FindSection } from "@/components/Sections";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function FindPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("find_title")} sub={t("find_sub")} />
      <PageBody>
        <FindSection />
        <Extra page="find" />
      </PageBody>
    </>
  );
}