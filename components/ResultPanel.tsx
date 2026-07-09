"use client";

import { Copy } from "lucide-react";
import type { ReactNode } from "react";

type ResultPanelProps = {
  title: string;
  children: ReactNode;
  copyText?: string;
};

export function ResultPanel({ title, children, copyText }: ResultPanelProps) {
  return (
    <section className="rounded-[8px] border border-line bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        {copyText ? (
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(copyText)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink transition hover:border-ink"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            复制
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}
