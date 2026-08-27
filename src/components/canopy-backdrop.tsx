/**
 * What plays through the wordmark when there is no footage.
 *
 * Not a stand-in photograph — a ram-air canopy, which is the design reference
 * the whole palette comes from. Flat, saturated panels cut on the diagonal, with
 * dark cell seams across them. It has to stay well clear of the ink ground in
 * luminance, because anything close to #12161C makes that part of a letterform
 * disappear into the plate around it.
 *
 * Static by design: ambient motion on a landing page is a tell, and the one
 * orchestrated moment in this build is the scroll transition.
 */
export function CanopyBackdrop() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cb-sky" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#123243" />
          <stop offset="60%" stopColor="#17435A" />
          <stop offset="100%" stopColor="#1E5064" />
        </linearGradient>
        <filter id="cb-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id="cb-vignette" cx="0.5" cy="0.44" r="0.85">
          <stop offset="62%" stopColor="#0A1622" stopOpacity="0" />
          <stop offset="100%" stopColor="#0A1622" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      <rect width="1200" height="700" fill="url(#cb-sky)" />

      {/*
        Canopy panels. Narrow and steeply raked so that even a short wordmark on a
        380px phone crosses several colour changes rather than sitting inside one
        flat band.
      */}
      <g transform="rotate(-26 600 350)">
        <rect x="-400" y="-60" width="2000" height="70" fill="#0E2A3C" />
        <rect x="-400" y="10" width="2000" height="54" fill="#00A5C4" />
        <rect x="-400" y="64" width="2000" height="22" fill="#DCE6EE" opacity="0.85" />
        <rect x="-400" y="86" width="2000" height="76" fill="#0E2A3C" />
        <rect x="-400" y="162" width="2000" height="92" fill="#00A5C4" opacity="0.92" />
        <rect x="-400" y="254" width="2000" height="30" fill="#123243" />
        <rect x="-400" y="284" width="2000" height="104" fill="#F04E98" />
        <rect x="-400" y="388" width="2000" height="26" fill="#DCE6EE" opacity="0.8" />
        <rect x="-400" y="414" width="2000" height="58" fill="#0E2A3C" />
        <rect x="-400" y="472" width="2000" height="88" fill="#F2A900" />
        <rect x="-400" y="560" width="2000" height="34" fill="#123243" />
        <rect x="-400" y="594" width="2000" height="70" fill="#00A5C4" opacity="0.8" />
        <rect x="-400" y="664" width="2000" height="40" fill="#DCE6EE" opacity="0.55" />
        <rect x="-400" y="704" width="2000" height="120" fill="#0E2A3C" />

        {/* cell seams: what makes it read as fabric under load rather than stripes */}
        <g stroke="#0A1622" strokeOpacity="0.42" strokeWidth="3">
          {Array.from({ length: 17 }, (_, i) => (
            <line key={i} x1={-400 + i * 125} y1="-80" x2={-400 + i * 125} y2="840" />
          ))}
        </g>
      </g>

      <rect width="1200" height="700" fill="url(#cb-vignette)" />
      <rect width="1200" height="700" filter="url(#cb-grain)" opacity="0.13" style={{ mixBlendMode: "overlay" }} />
    </svg>
  );
}
