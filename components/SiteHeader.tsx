import Link from "next/link";

const navItems = [
  { href: "/tools", label: "工具" },
  { href: "/templates", label: "模板库" },
  { href: "/articles", label: "文章" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="text-sm font-semibold tracking-wide text-ink">
          光伏风电资料助手
        </Link>
        <nav className="flex items-center gap-1 rounded-full border border-line bg-white p-1 text-sm text-slate-600">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 transition hover:bg-mist hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
