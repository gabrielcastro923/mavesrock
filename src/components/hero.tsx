"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useScroll, useReducedMotion } from "framer-motion";
import { BRAND } from "@/lib/brand";
import { CanopyBackdrop } from "@/components/canopy-backdrop";

const WORD = BRAND.name.toUpperCase();
/** The word should hold this much of the viewport width at every size. */
const WORD_WIDTH_RATIO = 0.88;
const MEASURE_SIZE = 100;

/**
 * The signature moment.
 *
 * Footage plays through the letterforms — the word is a window, not a label. The
 * knockout is an SVG <mask> rather than background-clip:text, which does not work
 * over a <video> and would not stay crisp across viewports anyway. The viewBox is
 * the viewport in CSS pixels, and the font size is derived from a real text
 * measurement, so MAVEROCK spans 88% of the width on a 380px phone and on a
 * 2560px monitor alike.
 *
 * On scroll, one continuous transition driven by scroll position: the ink plate
 * goes opaque, the word fills with paper, and it shrinks into the fixed nav to
 * land as the logotype. That is the only orchestrated motion in the build.
 */
export function Hero({ ctaHref = "#pick" }: { ctaHref?: string }) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<SVGTextRef>(null);

  // Both masks carry the same geometry, so both groups get the same transform.
  const wordGroups = useRef<(SVGGElement | null)[]>([]);
  const inkPlateRef = useRef<SVGRectElement>(null);
  const paperWordRef = useRef<SVGRectElement>(null);
  const belowRef = useRef<HTMLDivElement>(null);

  const reduced = useReducedMotion();
  const [box, setBox] = useState({ w: 1200, h: 700 });
  const [fontSize, setFontSize] = useState(160);
  const [hasVideo, setHasVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  // --- only mount a <video> if there is actually a file to play ---------------
  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    fetch("/hero.mp4", { method: "HEAD" })
      .then((r) => {
        if (!cancelled && r.ok) setHasVideo(true);
      })
      .catch(() => {
        /* no footage: the canopy backdrop is the intended fallback */
      });
    return () => {
      cancelled = true;
    };
  }, [reduced]);

  // --- measure, so the word always spans 88% of the viewport ------------------
  useLayoutEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setBox({ w, h });
      const node = measureRef.current;
      if (!node) return;
      const len = node.getComputedTextLength();
      if (len > 0) setFontSize((MEASURE_SIZE * (w * WORD_WIDTH_RATIO)) / len);
    };

    measure();
    // Webfont metrics differ from the fallback, so re-measure once Archivo lands.
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, []);

  // --- the scroll transition, applied imperatively ---------------------------
  // Writing attributes directly rather than re-rendering keeps this at one paint
  // per frame instead of a React pass per frame.
  useEffect(() => {
    const apply = (p: number) => {
      const clamped = Math.min(1, Math.max(0, p));
      const heroCx = box.w / 2;
      const heroCy = box.h * 0.44;
      const heroWidth = box.w * WORD_WIDTH_RATIO;

      // Land exactly on the real nav logotype, measured rather than guessed, so
      // the handoff holds at any breakpoint.
      const navEl = document.getElementById("nav-wordmark");
      const rect = navEl?.getBoundingClientRect();
      const targetCx = rect && rect.width > 0 ? rect.left + rect.width / 2 : 96;
      const targetCy = rect && rect.height > 0 ? rect.top + rect.height / 2 : 30;
      const targetScale = rect && rect.width > 0 ? rect.width / heroWidth : 0.14;

      const lerp = (a: number, b: number) => a + (b - a) * clamped;
      const x = lerp(heroCx, targetCx);
      const y = lerp(heroCy, targetCy);
      const s = lerp(1, targetScale);
      const transform = `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`;

      for (const g of wordGroups.current) g?.setAttribute("transform", transform);

      // Ink plate over the footage goes fully opaque…
      inkPlateRef.current?.setAttribute("opacity", String(clamped));
      // …and the word fills with paper, becoming the logotype it is about to be.
      paperWordRef.current?.setAttribute("opacity", String(clamped));

      // Hand off to the real nav wordmark right at the end.
      const svgWordOpacity = clamped < 0.9 ? 1 : Math.max(0, 1 - (clamped - 0.9) / 0.1);
      for (const g of wordGroups.current) g?.setAttribute("opacity", String(svgWordOpacity));

      // Tagline and CTA clear out early — they are not part of the handoff.
      if (belowRef.current) {
        const o = Math.max(0, 1 - clamped / 0.42);
        belowRef.current.style.opacity = String(o);
        belowRef.current.style.transform = `translateY(${(clamped * 40).toFixed(1)}px)`;
        belowRef.current.style.pointerEvents = o < 0.2 ? "none" : "auto";
      }
    };

    if (reduced) {
      apply(0);
      return;
    }
    apply(scrollYProgress.get());
    const unsub = scrollYProgress.on("change", apply);
    return () => unsub();
  }, [box.w, box.h, fontSize, reduced, scrollYProgress]);

  const { w, h } = box;

  // Sit the tagline just under the wordmark rather than at a fixed percentage:
  // on a 380px phone the word is small and a fixed offset leaves a dead band, on
  // a wide monitor the word is huge and a fixed offset collides with it.
  const wordCenterRatio = 0.44;
  const belowTop = Math.min(
    0.78,
    wordCenterRatio + (fontSize * 0.4) / Math.max(h, 1) + 0.055,
  );
  const textProps = {
    x: 0,
    y: 0,
    textAnchor: "middle" as const,
    dominantBaseline: "central" as const,
    fontSize,
    className: "display",
    style: { fontFamily: "var(--font-archivo), Arial Black, sans-serif" },
  };

  return (
    <div
      ref={runwayRef}
      className="relative"
      // The runway is the scroll distance the transition plays over. With reduced
      // motion there is no transition, so there is no runway.
      style={{ height: reduced ? "100svh" : "180svh" }}
    >
      <section className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ink">
        {/* --- the footage, or the canopy ------------------------------------ */}
        <div className="absolute inset-0">
          {hasVideo ? (
            <video
              className="h-full w-full object-cover"
              // Scaled up a touch so a slightly different aspect never shows bars.
              style={{ transform: "scale(1.06)", opacity: videoReady ? 1 : 0, transition: "opacity 400ms" }}
              src="/hero.mp4"
              poster="/hero-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onCanPlay={() => setVideoReady(true)}
              onError={() => setHasVideo(false)}
            />
          ) : null}
          {/* Always painted underneath: it is the poster when the video is still
              buffering, and the whole backdrop when there is no video at all. */}
          <div className="absolute inset-0" style={{ zIndex: hasVideo && videoReady ? -1 : 0 }}>
            <CanopyBackdrop />
          </div>
        </div>

        {/* --- the knockout -------------------------------------------------- */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Reference glyphs. Hidden, but laid out — an element inside <defs>
              has no layout and would measure zero. */}
          <text
            {...textProps}
            ref={measureRef}
            fontSize={MEASURE_SIZE}
            visibility="hidden"
            aria-hidden="true"
          >
            {WORD}
          </text>

          <defs>
            {/* Paints everywhere EXCEPT the word: this is the ink plate. */}
            <mask id="mv-plate" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
              <rect width={w} height={h} fill="white" />
              <g ref={(el) => { wordGroups.current[0] = el; }}>
                <text {...textProps} fill="black">
                  {WORD}
                </text>
              </g>
            </mask>

            {/* Paints ONLY the word: used to fill it with paper on scroll. */}
            <mask id="mv-word" maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
              <rect width={w} height={h} fill="black" />
              <g ref={(el) => { wordGroups.current[1] = el; }}>
                <text {...textProps} fill="white">
                  {WORD}
                </text>
              </g>
            </mask>
          </defs>

          {/* order matters: kill the footage, lay the plate, then fill the word */}
          <rect ref={inkPlateRef} width={w} height={h} fill="var(--color-ink)" opacity="0" />
          <rect width={w} height={h} fill="var(--color-ink)" mask="url(#mv-plate)" />
          <rect
            ref={paperWordRef}
            width={w}
            height={h}
            fill="var(--color-paper)"
            mask="url(#mv-word)"
            opacity="0"
          />
        </svg>

        {/* --- tagline + one CTA, outside the mask --------------------------- */}
        <div
          ref={belowRef}
          className="pointer-events-auto absolute inset-x-0 z-10 flex flex-col items-center px-6 text-center"
          style={{ top: `${(belowTop * 100).toFixed(2)}%`, transition: "none" }}
        >
          <p className="display text-[15px] tracking-[0.06em] text-paper/70 sm:text-[18px]">
            {BRAND.tagline}
          </p>
          <Link
            href={ctaHref}
            className="mt-5 inline-flex items-center gap-2 rounded-chip bg-air px-5 py-3 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#ff5da6]"
          >
            Find your people
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M7 2.5v9M3 7.5l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <p className="mt-4 max-w-[34ch] text-[13px] leading-relaxed text-paper/45">
            {BRAND.metro} · certified, competent, and tired of going alone
          </p>
        </div>
      </section>

      {/* The word is decorative in the SVG; this is the accessible heading. */}
      <h1 className="sr-only">
        {BRAND.name} — {BRAND.tagline}
      </h1>
    </div>
  );
}

/** getComputedTextLength lives on SVGTextElement; React's ref type needs it. */
type SVGTextRef = SVGTextElement;
