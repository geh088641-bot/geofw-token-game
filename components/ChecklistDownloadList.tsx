import { MaterialDownloadButton } from "@/components/MaterialDownloadButton";
import type { PvChecklistInput } from "@/lib/generators";

type ChecklistDownloadListProps = {
  title: string;
  items: string[];
  context: PvChecklistInput;
};

export function ChecklistDownloadList({
  title,
  items,
  context,
}: ChecklistDownloadListProps) {
  return (
    <div>
      <h3 className="mb-3 text-base font-semibold text-ink">{title}</h3>
      <ul className="space-y-3 text-slate-700">
        {items.map((item) => (
          <li
            key={item}
            className="flex flex-col gap-3 rounded-[8px] bg-mist px-4 py-4 leading-7 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-lg font-semibold text-slate-700">{item}</span>
            <MaterialDownloadButton materialName={item} context={context} />
          </li>
        ))}
      </ul>
    </div>
  );
}
