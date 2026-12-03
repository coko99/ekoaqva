import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { siteUrl } from "@/lib/paths";

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Eko Aqua System",
    template: "%s · Eko Aqua System",
  },
  description:
    "Dezinfekcija, tretman kamenca i otpadnih voda. Eko Aqua System d.o.o., Kruševac.",
  robots:
    process.env.SITE_INDEXABLE === "true"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const lang = headerList.get("x-locale") === "en" ? "en" : "sr";

  return (
    <html lang={lang} className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full text-ink">{children}</body>
    </html>
  );
}
