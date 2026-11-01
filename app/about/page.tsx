"use client";

import About from "@/components/About";
import Reviews from "@/components/Reviews";
import { PageBody } from "@/components/PageHead";

export default function AboutPage() {
  return (
    <>
      <PageBody>
        <About />
      </PageBody>
      <section className="section section--tint">
        <div className="wrap">
          <Reviews />
        </div>
      </section>
    </>
  );
}