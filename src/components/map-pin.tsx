"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Static OpenStreetMap pin via Leaflet. No API key, no tile account, no
 * Google Maps bill. If tiles cannot be reached — a dead zone, an offline
 * laptop — the component degrades to a legible coordinate readout rather than
 * a grey rectangle, because the meeting point text is the part that matters.
 */
export function MapPin({
  lat,
  lng,
  label,
  accent,
}: {
  lat: number;
  lng: number;
  label: string;
  accent: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilesOk, setTilesOk] = useState(true);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;

      map = L.map(ref.current, {
        center: [lat, lng],
        zoom: 13,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
        dragging: false,
        doubleClickZoom: false,
      });

      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap",
      });
      tiles.on("tileerror", () => setTilesOk(false));
      tiles.addTo(map);

      // A canopy-coloured pin drawn inline, to stay in the palette.
      L.marker([lat, lng], {
        icon: L.divIcon({
          className: "",
          html: `<span style="display:block;width:16px;height:16px;border-radius:50%;background:${accent};box-shadow:0 0 0 4px ${accent}40, 0 0 0 1.5px #12161C"></span>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
      }).addTo(map);
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, accent]);

  return (
    <div className="relative overflow-hidden rounded-chip ring-1 ring-inset ring-ink-line">
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin=""
      />
      <div
        ref={ref}
        className="h-[220px] w-full sm:h-[260px]"
        style={{ background: "var(--color-ink-raise)", filter: "grayscale(0.55) contrast(0.9) brightness(0.78)" }}
        aria-label={`Map showing ${label}`}
        role="img"
      />
      {!tilesOk ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink-raise p-4 text-center">
          <span
            className="mb-4 block h-3.5 w-3.5 rounded-full"
            style={{ background: accent, boxShadow: `0 0 0 6px ${accent}26` }}
            aria-hidden="true"
          />
          <span className="label text-paper/45">Meeting point</span>
          <span className="mt-2 max-w-[34ch] text-[15px] font-medium">{label}</span>
          <span className="num mt-1.5 text-[13px] text-paper/50">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </span>
          <span className="mt-3 text-[12px] text-paper/30">Map tiles unavailable right now.</span>
        </div>
      ) : null}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }}
      />
    </div>
  );
}
