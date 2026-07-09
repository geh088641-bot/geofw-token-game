"use client";

import { Download } from "lucide-react";
import {
  materialTemplateFilename,
  materialTemplateHtml,
} from "@/lib/materialTemplates";
import type { PvChecklistInput } from "@/lib/generators";

type MaterialDownloadButtonProps = {
  materialName: string;
  context: PvChecklistInput;
};

export function MaterialDownloadButton({
  materialName,
  context,
}: MaterialDownloadButtonProps) {
  const handleDownload = () => {
    const text = materialTemplateHtml(materialName, context);
    const blob = new Blob([text], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = materialTemplateFilename(materialName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-ink hover:bg-white"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      下载模板
    </button>
  );
}
