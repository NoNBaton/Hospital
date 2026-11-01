"use client";

import { useApp } from "@/components/AppContext";
import Partners from "@/components/Partners";
import Extra from "@/components/Extra";
import PageHead, { PageBody } from "@/components/PageHead";

export default function PartnersPage() {
  const { t } = useApp();
  return (
    <>
      <PageHead title={t("pt_title")} sub={t("pt_sub")} />
      <PageBody>
        <Partners />
        <Extra page="partners" />
      </PageBody>
    </>
  );
}