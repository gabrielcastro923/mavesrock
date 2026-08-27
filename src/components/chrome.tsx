"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { Avatar } from "@/components/avatar";
import { DevUserSwitcher } from "@/components/dev-user-switcher";

const NAV = [
  { href: "/sessions", label: "Sessions" },
  { href: "/crews", label: "Crews" },
  { href: "/sessions/new", label: "Post" },
  { href: "/me", label: "Me" },
];

/**
 * Top bar on desktop, bottom bar on mobile. On the landing page the bar starts
 * transparent and out of the way, because the hero owns the top of the screen —
 * it resolves in as the hero wordmark shrinks into it.
 */
export function Chrome({
  user,
  devUsers,
  children,
}: {
  user: { id: string; name: string; avatarUrl: string } | null;
  devUsers: { id: string; name: string; email: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const onLanding = pathname === "/";
  // How far down the hero we are. Only meaningful on the landing page; every
  // other route has a resolved bar from the first paint.
  const [past, setPast] = useState({ bar: false, wordmark: false });

  // The wordmark resolves later than the bar: the hero word is still travelling
  // toward this slot until the very end, and two of them at once reads as a bug.
  const scrolled = onLanding ? past.bar : true;
  const wordmarkIn = onLanding ? past.wordmark : true;

  useEffect(() => {
    if (!onLanding) return;
    const onScroll = () =>
      setPast({
        bar: window.scrollY > window.innerHeight * 0.62,
        wordmark: window.scrollY > window.innerHeight * 0.78,
      });
    // Deferred rather than called inline, so a refresh part-way down the page
    // still resolves the bar without a synchronous set during the effect.
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onLanding]);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-200"
        style={{
          height: "var(--nav-h)",
          background: scrolled ? "rgba(12,15,20,0.92)" : "transparent",
          borderBottom: `1px solid ${scrolled ? "var(--color-ink-line)" : "transparent"}`,
          backdropFilter: scrolled ? "saturate(140%)" : undefined,
        }}
      >
        <div className="mx-auto flex h-full w-full max-w-[1240px] items-center gap-4 px-4 sm:px-6">
          <Link
            href={user ? "/sessions" : "/"}
            className="flex items-center gap-2.5"
            aria-label={BRAND.name}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.logoSrc}
              alt=""
              width={26}
              height={26}
              className="text-paper transition-opacity duration-200"
              style={{ opacity: scrolled ? 1 : 0 }}
            />
            <span
              id="nav-wordmark"
              className="display text-[19px] leading-none transition-opacity duration-200"
              style={{ opacity: wordmarkIn ? 1 : 0 }}
            >
              {BRAND.name}
            </span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {user
              ? NAV.map((item) => {
                  const active =
                    item.href === "/sessions"
                      ? pathname === "/sessions"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="label rounded-chip px-3 py-2 transition-colors duration-150"
                      style={{
                        color: active ? "var(--color-paper)" : "rgba(232,234,230,0.55)",
                        background: active ? "var(--color-ink-raise)" : "transparent",
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })
              : null}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <DevUserSwitcher users={devUsers} currentId={user?.id ?? null} />
            {user ? (
              <Link href="/me" className="flex items-center gap-2" aria-label="Your dashboard">
                <Avatar name={user.name} src={user.avatarUrl} size={28} />
              </Link>
            ) : (
              <Link
                href="/join"
                className="label rounded-chip px-3 py-2 transition-colors duration-150"
                style={{ color: scrolled ? "var(--color-paper)" : "rgba(232,234,230,0.9)" }}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main
        style={{
          paddingTop: onLanding ? 0 : "var(--nav-h)",
          paddingBottom: user ? "calc(var(--bottom-nav-h) + 20px)" : undefined,
        }}
        className={user ? "md:pb-10" : undefined}
      >
        {children}
      </main>

      {user ? <BottomNav pathname={pathname} /> : null}
    </>
  );
}

/** Thumb-reachable, because everybody using this is in a parking lot at 6am. */
function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-line bg-[rgba(12,15,20,0.96)] md:hidden"
      style={{ height: "var(--bottom-nav-h)", paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Primary"
    >
      <ul className="mx-auto flex h-full max-w-[560px] items-stretch">
        {NAV.map((item) => {
          const active =
            item.href === "/sessions" ? pathname === "/sessions" : pathname.startsWith(item.href);
          const isPost = item.href === "/sessions/new";
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className="relative flex h-full flex-col items-center justify-center gap-1.5 transition-colors duration-150"
                style={{ color: active ? "var(--color-paper)" : "rgba(232,234,230,0.5)" }}
              >
                <NavGlyph kind={item.href} active={active} />
                <span className="label" style={{ fontSize: 10 }}>
                  {item.label}
                </span>
                {isPost ? (
                  <span
                    className="absolute inset-x-0 top-0 mx-auto h-[2px] w-8 rounded-full"
                    style={{ background: active ? "var(--color-air)" : "transparent" }}
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Hand-drawn marks rather than a generic icon set. */
function NavGlyph({ kind, active }: { kind: string; active: boolean }) {
  const stroke = active ? "var(--color-paper)" : "rgba(232,234,230,0.5)";
  const common = { width: 19, height: 19, viewBox: "0 0 20 20", fill: "none", "aria-hidden": true } as const;
  if (kind === "/sessions")
    return (
      <svg {...common}>
        <path d="M3 5h14M3 10h14M3 15h9" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  if (kind === "/crews")
    return (
      <svg {...common}>
        <circle cx="7" cy="7" r="2.6" stroke={stroke} strokeWidth="1.6" />
        <circle cx="13.6" cy="8.4" r="2" stroke={stroke} strokeWidth="1.6" />
        <path d="M2.5 16c.6-2.6 2.4-4 4.5-4s3.9 1.4 4.5 4" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M13 12.4c1.8.2 3.1 1.4 3.6 3.6" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  if (kind === "/sessions/new")
    return (
      <svg {...common}>
        <path d="M10 3.5v13M3.5 10h13" stroke={active ? "var(--color-air)" : stroke} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="10" cy="7" r="3.1" stroke={stroke} strokeWidth="1.6" />
      <path d="M3.8 16.5c.8-3.1 3.2-4.8 6.2-4.8s5.4 1.7 6.2 4.8" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
