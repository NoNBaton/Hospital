"use client";

import { useApp } from "@/components/AppContext";
import FamilyPanel from "@/components/FamilyPanel";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function FamilyPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("nav_family")} sub={t("an_disclaimer")} />
      <PageBody>
        <FamilyPanel />
        <Extra page="family" />
      </PageBody>
    </>
  );
}