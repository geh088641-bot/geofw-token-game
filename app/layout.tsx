import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  metadataBase: new URL("https://geofw.it.com"),
  title: {
    default: "光伏风电资料助手 - 新能源项目免费 AI 工具站",
    template: "%s | 光伏风电资料助手",
  },
  description:
    "光伏风电资料助手提供光伏资料清单、风电巡检报告、储能电站运维、新能源项目工具和施工日志生成器。",
  keywords: [
    "光伏资料清单",
    "风电巡检报告",
    "储能电站运维",
    "新能源项目工具",
    "施工日志生成器",
  ],
  openGraph: {
    title: "光伏风电资料助手",
    description: "新能源项目资料、施工日志、运维巡检报告，一键生成。",
    url: "https://geofw.it.com",
    siteName: "光伏风电资料助手",
    locale: "zh_CN",
    type: "website",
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
        <footer className="border-t border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 光伏风电资料助手</p>
            <p>免费新能源项目资料工具站</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
