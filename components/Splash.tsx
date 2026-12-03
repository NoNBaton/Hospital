"use client";

import { useEffect, useState } from "react";

const CSS = `
.nfs{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--bg,#0a1424);
  animation:nfs-out .5s ease 2.6s forwards}
@keyframes nfs-out{to{opacity:0;visibility:hidden;pointer-events:none}}
.nfs__in{display:grid;justify-items:center;gap:4px}
.nfs__stage{position:relative;width:160px;height:150px;display:grid;place-items:center}

.nfs__pin{position:relative;z-index:2;opacity:0;transform-origin:50% 95%;
  animation:nfs-drop .9s cubic-bezier(.3,1.4,.5,1) .1s forwards}
@keyframes nfs-drop{
  0%{opacity:0;transform:translateY(-60px) scale(.9)}
  55%{opacity:1;transform:translateY(0) scale(1.05,.92)}
  75%{transform:translateY(-8px) scale(.98,1.04)}
  100%{opacity:1;transform:translateY(0) scale(1)}}

.nfs__shadow{position:absolute;bottom:6px;width:46px;height:10px;border-radius:50%;
  background:rgba(20,184,166,.35);filter:blur(4px);opacity:0;animation:nfs-shadow .9s ease-out .1s forwards}
@keyframes nfs-shadow{0%{opacity:0;transform:scale(.3)}55%{opacity:1;transform:scale(1)}100%{opacity:.8;transform:scale(1)}}

.nfs__wave{position:absolute;bottom:4px;width:30px;height:12px;border-radius:50%;
  border:2px solid #14b8a6;opacity:0;animation:nfs-wave 1.3s ease-out forwards}
.nfs__wave--2{animation-delay:.9s}
.nfs__wave--1{animation-delay:.65s}
@keyframes nfs-wave{0%{opacity:.8;transform:scale(.4)}100%{opacity:0;transform:scale(4.5)}}

.nfs__cross{transform-box:fill-box;transform-origin:center;animation:nfs-cross .8s ease-in-out 1s}
@keyframes nfs-cross{0%,100%{transform:scale(1)}30%{transform:scale(1.25)}55%{transform:scale(.95)}75%{transform:scale(1.12)}}

.nfs__badge{transform-box:fill-box;transform-origin:center;transform:scale(0);
  animation:nfs-badge .45s cubic-bezier(.3,1.7,.5,1) .95s forwards}
@keyframes nfs-badge{to{transform:scale(1)}}

.nfs__line{stroke:#14b8a6;stroke-dasharray:1;stroke-dashoffset:1;
  filter:drop-shadow(0 0 5px rgba(20,184,166,.7));animation:nfs-draw .9s ease-in-out 1.05s forwards}
@keyframes nfs-draw{to{stroke-dashoffset:0}}

.nfs__word{font-size:34px;font-weight:700;letter-spacing:-.5px;color:var(--ink,#fff);
  opacity:0;transform:translateY(8px);animation:nfs-word .6s ease-out 1.3s forwards}
.nfs__word b{color:#14b8a6;font-weight:700}
@keyframes nfs-word{to{opacity:1;transform:translateY(0)}}

@media (prefers-reduced-motion:reduce){
  .nfs__pin,.nfs__word,.nfs__shadow{animation:none;opacity:1;transform:none}
  .nfs__badge{animation:none;transform:scale(1)}
  .nfs__line{animation:none;stroke-dashoffset:0}
  .nfs__cross,.nfs__wave{animation:none}
  .nfs__wave{display:none}
  .nfs{animation:nfs-out .01s linear 1.2s forwards}
}
`;

export default function Splash() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setGone(true), 3200);
    return () => clearTimeout(t);
  }, []);

  if (gone) return null;

  return (
    <div className="nfs" aria-hidden="true">
      <style>{CSS}</style>
      <div className="nfs__in">
        <div className="nfs__stage">
          <span className="nfs__wave nfs__wave--1" />
          <span className="nfs__wave nfs__wave--2" />
          <span className="nfs__shadow" />

          <svg className="nfs__pin" width="110" height="110" viewBox="0 0 40 40">
            <defs>
              <linearGradient id="nfsGrad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#3b82f6" />
                <stop offset="1" stopColor="#14b8a6" />
              </linearGradient>
            </defs>
            <path
              d="M20 2C12 2 5.5 8.4 5.5 16.3 5.5 26.6 20 38 20 38s14.5-11.4 14.5-21.7C34.5 8.4 28 2 20 2Z"
              fill="url(#nfsGrad)"
            />
            <path
              className="nfs__cross"
              d="M17.2 9.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7z"
              fill="#fff"
            />
            <g className="nfs__badge">
              <circle cx="31" cy="31" r="7" fill="#fff" />
              <circle cx="31" cy="31" r="5.6" fill="#22c55e" />
              <path d="M28.2 31.1l2 2 3.6-3.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        </div>

        <svg viewBox="0 0 320 60" width="260" height="48">
          <path
            className="nfs__line"
            pathLength={1}
            d="M0 32H100l8-3 7 3h8l7-20 10 42 10-52 10 40 7-10h145"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="nfs__word">
          Navbat<b>free</b>
        </div>
      </div>
    </div>
  );
}