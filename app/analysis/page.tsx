"use client";

import { useApp } from "@/components/AppContext";
import { AnalysisSection } from "@/components/Sections";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function AnalysisPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("an_title")} sub={t("an_sub")} />
      <PageBody>
        <AnalysisSection />
        <Extra page="analysis" />
      </PageBody>
    </>
  );
}