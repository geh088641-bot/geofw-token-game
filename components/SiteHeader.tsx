import Link from "next/link";

const navItems = [
  { href: "/game", label: "Play Game" },
  { href: "/#contract", label: "Contract" },
  { href: "/#token-rules", label: "Rules" },
  { href: "/#wallet", label: "Wallet" },
];

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-white/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <img src="/gtt-logo.svg" alt="" className="h-8 w-8 rounded-[8px]" />
          <span className="hidden sm:inline">Geo Test Token</span>
        </Link>
        <nav className="flex max-w-[78vw] items-center gap-1 overflow-x-auto rounded-full border border-line bg-white p-1 text-xs text-slate-600 sm:text-sm">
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
