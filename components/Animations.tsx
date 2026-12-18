"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const FX = ".card, .reco__card, .rec__card, .review, .ticket, .about__card, .extra__item";
const TILT = ".card, .reco__card, .rec__card";
const MAGNET = ".btn--accent, .btn--primary, .btn--sos";

// селектор → вариант появления при прокрутке
const AUTO: [string, string][] = [
  [".section__head", "up"],
  [".finder, .an, .pt, .fam, .about__steps, .reviews__head, .extra > h3", "blur"],
  [".card, .extra__item, .about__steps > div, .kpis > div", "up"],
  [".nd > div, .review, .reco__card, .rec__card, .ticket", "zoom"],
  [".about__card:nth-child(odd)", "left"],
  [".about__card:nth-child(even)", "right"],
  ["[data-reveal]", "up"],
];

export default function Animations() {
  const path = usePathname();
  const first = useRef(true);

  // плавный вход при смене страницы
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const main = document.querySelector("main");
    if (!main) return;
    main.classList.remove("page-in");
    void (main as HTMLElement).offsetWidth;
    main.classList.add("page-in");
    const t = setTimeout(() => main.classList.remove("page-in"), 900);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

    // ---- полоса прогресса ----
    const bar = document.createElement("div");
    bar.className = "fx-progress";
    document.body.appendChild(bar);

    // ---- кнопка «наверх» с кольцом прогресса ----
    const top = document.createElement("button");
    top.type = "button";
    top.className = "fx-top";
    top.setAttribute("aria-label", "Up");
    top.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    top.onclick = () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    document.body.appendChild(top);

    let sRaf = 0;
    const onScroll = () => {
      if (sRaf) return;
      sRaf = requestAnimationFrame(() => {
        sRaf = 0;
        const max = document.documentElement.scrollHeight - innerHeight;
        root.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0));
        root.style.setProperty("--sy", String(Math.round(Math.min(scrollY, 1200))));
        root.toggleAttribute("data-scrolled", scrollY > 8);
        top.classList.toggle("show", scrollY > 500);
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ---- появление при прокрутке ----
    const io = new IntersectionObserver(
      (items) =>
        items.forEach((it) => {
          if (it.isIntersecting) {
            it.target.classList.add("in");
            it.target.setAttribute("data-in", "");
            io.unobserve(it.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      const counters = new Map<Element, number>();
      for (const [sel, variant] of AUTO) {
        document.querySelectorAll(`main :is(${sel})`).forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          if (!el.getAttribute("data-reveal")) el.setAttribute("data-reveal", variant);
          const p = el.parentElement as Element;
          const n = counters.get(p) ?? 0;
          counters.set(p, n + 1);
          (el as HTMLElement).style.setProperty("--i", String(Math.min(n, 6)));
          io.observe(el);
        });
      }
    };
    let scanRaf = 0;
    const scanSoon = () => {
      if (scanRaf) return;
      scanRaf = requestAnimationFrame(() => {
        scanRaf = 0;
        scan();
      });
    };
    scan();
    const mo = new MutationObserver(scanSoon);
    mo.observe(document.body, { childList: true, subtree: true });

    // ---- волна и частицы на кнопках ----
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest(".btn") as HTMLElement | null;
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      const r = btn.getBoundingClientRect();
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.left = `${e.clientX - r.left}px`;
      s.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(s);
      setTimeout(() => s.remove(), 650);

      if (!reduced && btn.matches(".btn--accent, .btn--primary")) {
        for (let i = 0; i < 12; i++) {
          const p = document.createElement("i");
          p.className = "fx-particle";
          p.style.left = `${e.clientX}px`;
          p.style.top = `${e.clientY}px`;
          p.style.background = i % 2 ? "var(--accent)" : "#14b8a6";
          document.body.appendChild(p);
          const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.5;
          const d = 40 + Math.random() * 50;
          p.animate(
            [
              { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
              { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0)`, opacity: 0 },
            ],
            { duration: 600 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)" },
          ).onfinish = () => p.remove();
        }
      }
    };
    document.addEventListener("click", onClick);

    // ---- курсор: свечение, spotlight, наклон, магнит ----
    let glow: HTMLDivElement | null = null;
    let onMove: ((e: PointerEvent) => void) | null = null;
    let onLeave: (() => void) | null = null;

    if (fine && !reduced) {
      glow = document.createElement("div");
      glow.className = "fx-glow";
      document.body.appendChild(glow);

      let raf = 0;
      let mx = 0;
      let my = 0;
      let target: Element | null = null;
      let lastTilt: HTMLElement | null = null;
      let lastMag: HTMLElement | null = null;

      const resetTilt = (el: HTMLElement | null) => {
        el?.style.setProperty("--rx", "0deg");
        el?.style.setProperty("--ry", "0deg");
      };
      const resetMag = (el: HTMLElement | null) => {
        el?.style.setProperty("--tx", "0px");
        el?.style.setProperty("--ty", "0px");
      };

      const frame = () => {
        raf = 0;
        glow!.style.transform = `translate3d(${mx}px,${my}px,0)`;

        const fx = target?.closest?.(FX) as HTMLElement | null;
        if (fx) {
          const r = fx.getBoundingClientRect();
          const x = mx - r.left;
          const y = my - r.top;
          fx.style.setProperty("--mx", `${x}px`);
          fx.style.setProperty("--my", `${y}px`);
          if (fx.matches(TILT)) {
            fx.style.setProperty("--rx", `${(y / r.height - 0.5) * -8}deg`);
            fx.style.setProperty("--ry", `${(x / r.width - 0.5) * 8}deg`);
          }
        }
        const tilt = fx && fx.matches(TILT) ? fx : null;
        if (lastTilt && lastTilt !== tilt) resetTilt(lastTilt);
        lastTilt = tilt;

        const mg = target?.closest?.(MAGNET) as HTMLElement | null;
        if (mg && !(mg as HTMLButtonElement).disabled) {
          const r = mg.getBoundingClientRect();
          const clamp = (v: number) => Math.max(-8, Math.min(8, v));
          mg.style.setProperty("--tx", `${clamp((mx - (r.left + r.width / 2)) * 0.18)}px`);
          mg.style.setProperty("--ty", `${clamp((my - (r.top + r.height / 2)) * 0.25)}px`);
        }
        if (lastMag && lastMag !== mg) resetMag(lastMag);
        lastMag = mg;
      };

      onMove = (e) => {
        mx = e.clientX;
        my = e.clientY;
        target = e.target as Element;
        glow!.classList.add("on");
        if (!raf) raf = requestAnimationFrame(frame);
      };
      onLeave = () => {
        glow!.classList.remove("on");
        target = null;
        resetTilt(lastTilt);
        resetMag(lastMag);
      };
      addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    return () => {
      removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      if (onMove) removeEventListener("pointermove", onMove);
      if (onLeave) document.documentElement.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      mo.disconnect();
      bar.remove();
      top.remove();
      glow?.remove();
    };
  }, []);

  return null;
}