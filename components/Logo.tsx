export default function Logo({ size = 34 }: { size?: number }) {
  return (
    <>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: "none" }}>
        <defs>
          <linearGradient id="nfLogoGrad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
        {/* метка на карте */}
        <path
          d="M20 2C12 2 5.5 8.4 5.5 16.3 5.5 26.6 20 38 20 38s14.5-11.4 14.5-21.7C34.5 8.4 28 2 20 2Z"
          fill="url(#nfLogoGrad)"
        />
        {/* крест */}
        <path d="M17.2 9.5h5.6v5.7h5.7v5.6h-5.7v5.7h-5.6v-5.7h-5.7v-5.6h5.7z" fill="#fff" />
        {/* галочка «без очереди» */}
        <circle cx="31" cy="31" r="7" fill="#fff" />
        <circle cx="31" cy="31" r="5.6" fill="#22c55e" />
        <path d="M28.2 31.1l2 2 3.6-3.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo__text">
        Navbat<b>free</b>
      </span>
    </>
  );
}   