"use client";

import { Download } from "lucide-react";

type DownloadTextButtonProps = {
  filename: string;
  text: string;
  label?: string;
  mimeType?: string;
};

export function DownloadTextButton({
  filename,
  text,
  label = "下载",
  mimeType = "text/markdown;charset=utf-8",
}: DownloadTextButtonProps) {
  const handleDownload = () => {
    const blob = new Blob([text], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={!text}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
