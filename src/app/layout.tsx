import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Chrome } from "@/components/chrome";
import "./globals.css";

// Display: variable grotesque with a real width axis, so the hero wordmark can
// be pushed genuinely wide — wide counters show more footage through the mask.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Body: neutral, mildly technical, true tabular figures. This app is a wall of
// times, depths and capacities.
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description:
    "Find people at your level to dive, kite, ride and sail with. Real sessions, real dates, real skill floors. Not a feed.",
  icons: { icon: BRAND.logoSrc },
};

export const viewport: Viewport = {
  themeColor: "#12161C",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  // The dev-only user switcher needs the roster. Only queried outside production.
  const devUsers =
    process.env.NODE_ENV === "production"
      ? []
      : await db.user.findMany({
          select: { id: true, name: true, email: true },
          orderBy: { name: "asc" },
        });

  return (
    <html lang="en" className={`${archivo.variable} ${plex.variable}`}>
      <body>
        <Chrome user={user} devUsers={devUsers}>
          {children}
        </Chrome>
      </body>
    </html>
  );
}
