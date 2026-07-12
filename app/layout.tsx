import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  metadataBase: new URL("https://geofw.it.com"),
  title: {
    default: "Geo Test Token (GTT) - BNB Chain Token",
    template: "%s | Geo Test Token",
  },
  description:
    "Geo Test Token (GTT) is a fixed-supply BEP-20 token deployed on BNB Chain mainnet with a verified BscScan contract.",
  keywords: [
    "Geo Test Token",
    "GTT",
    "BNB Chain token",
    "BEP-20",
    "BscScan verified token",
  ],
  icons: {
    icon: "/gtt-logo.svg",
  },
  openGraph: {
    title: "Geo Test Token (GTT)",
    description: "Fixed-supply BEP-20 token on BNB Chain.",
    url: "https://geofw.it.com",
    siteName: "Geo Test Token",
    locale: "en_US",
    type: "website",
    images: ["/gtt-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer border-t border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Geo Test Token</p>
            <p>BNB Chain BEP-20 token information site</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
