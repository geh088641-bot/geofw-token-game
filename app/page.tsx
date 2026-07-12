import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Coins,
  ExternalLink,
  Flame,
  Gamepad2,
  Network,
  ShieldCheck,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Geo Test Token (GTT) - BNB Chain 固定总量代币",
  description:
    "Geo Test Token (GTT) 是部署在 BNB Chain 主网的固定总量 BEP-20 代币，总量 1,000,000，源码已在 BscScan 验证。",
};

const contractAddress = "0x8EcBa82714A84A099c9F844355889DEC509584cc";
const holderAddress = "0x6fB5aF5be5a6a05b03C89968710E1b1C483e4a3C";
const bscScanUrl = `https://bscscan.com/address/${contractAddress}`;

const facts = [
  { label: "Network", value: "BNB Chain", icon: Network },
  { label: "Standard", value: "BEP-20", icon: BadgeCheck },
  { label: "Total Supply", value: "1,000,000 GTT", icon: Coins },
  { label: "Decimals", value: "18", icon: ShieldCheck },
];

const rules = [
  "Fixed total supply",
  "No future minting function",
  "No blacklist or trading tax",
  "Token holders can burn their own GTT",
];

export default function HomePage() {
  return (
    <main className="bg-[#F7FAF8]">
      <section className="bg-white">
        <div className="mx-auto grid min-h-[78vh] max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1fr_0.9fr] lg:py-20">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              BNB Chain mainnet token
            </p>
            <h1 className="text-5xl font-semibold leading-tight text-ink sm:text-6xl lg:text-7xl">
              Geo Test Token
            </h1>
            <p className="mt-5 text-3xl font-semibold text-emerald-700">GTT</p>
            <p className="mt-6 max-w-2xl text-xl leading-9 text-slate-600">
              A fixed-supply BEP-20 token deployed on BNB Chain. The contract is verified on
              BscScan and designed with simple, transparent token rules.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/game"
                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-amber-400 px-5 py-3 text-sm font-semibold text-amber-950 transition hover:bg-amber-300"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                进入游戏 / Play Game
              </Link>
              <a
                href={bscScanUrl}
                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                target="_blank"
                rel="noreferrer"
              >
                View Contract
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#contract"
                className="inline-flex items-center justify-center gap-2 rounded-[8px] border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mist"
              >
                Copy Token Details
              </a>
            </div>
          </div>
          <div className="rounded-[8px] border border-line bg-[#F7FAF8] p-5 shadow-soft">
            <div className="flex items-center gap-5 rounded-[8px] bg-white p-5">
              <img src="/gtt-logo.svg" alt="GTT logo" className="h-24 w-24 rounded-[24px]" />
              <div>
                <p className="text-sm font-semibold text-slate-500">Token</p>
                <p className="mt-1 text-4xl font-semibold text-ink">GTT</p>
                <p className="mt-2 text-sm text-slate-600">Geo Test Token</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div key={fact.label} className="rounded-[8px] border border-line bg-white p-4">
                    <Icon className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                    <p className="mt-4 text-xs font-semibold uppercase text-slate-500">
                      {fact.label}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-ink">{fact.value}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="contract" className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold uppercase text-emerald-700">Contract</p>
            <h2 className="mt-3 text-3xl font-semibold text-ink">Verified on BscScan</h2>
            <p className="mt-4 leading-8 text-slate-600">
              Always verify the contract address before importing, transferring, or trading GTT.
            </p>
          </div>
          <div className="rounded-[8px] border border-line bg-white p-5">
            <dl className="space-y-5">
              <div>
                <dt className="text-sm font-semibold text-slate-500">Contract address</dt>
                <dd className="mt-2 break-all font-mono text-sm text-ink">{contractAddress}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-slate-500">Initial holder</dt>
                <dd className="mt-2 break-all font-mono text-sm text-ink">{holderAddress}</dd>
              </div>
              <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row">
                <a
                  href={bscScanUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open BscScan
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="https://pancakeswap.finance/"
                  className="inline-flex items-center justify-center gap-2 rounded-[8px] border border-line px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mist"
                  target="_blank"
                  rel="noreferrer"
                >
                  PancakeSwap
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section id="token-rules" className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {rules.map((rule) => (
              <div key={rule} className="rounded-[8px] border border-line p-5">
                <ShieldCheck className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                <p className="mt-5 text-lg font-semibold text-ink">{rule}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="wallet" className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[8px] border border-line bg-white p-8">
            <Wallet className="h-8 w-8 text-emerald-700" aria-hidden="true" />
            <h2 className="mt-6 text-3xl font-semibold text-ink">Add GTT to your wallet</h2>
            <p className="mt-4 leading-8 text-slate-600">
              Switch MetaMask to BNB Chain, import a custom token, and paste the verified
              contract address above.
            </p>
          </div>
          <div className="rounded-[8px] border border-amber-200 bg-amber-50 p-8">
            <Flame className="h-8 w-8 text-amber-700" aria-hidden="true" />
            <h2 className="mt-6 text-3xl font-semibold text-ink">Risk notice</h2>
            <p className="mt-4 leading-8 text-slate-700">
              GTT is a new token. Liquidity, price discovery, and third-party listings are not
              guaranteed. Check the contract address and understand the risks before any transfer
              or swap.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
