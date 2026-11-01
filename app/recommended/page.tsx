"use client";

import { useApp } from "@/components/AppContext";
import { RecoSection } from "@/components/Sections";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function RecommendedPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("nav_reco")} sub={t("an_disclaimer")} />
      <PageBody>
        <RecoSection />
        <Extra page="recommended" />
      </PageBody>
    </>
  );
}