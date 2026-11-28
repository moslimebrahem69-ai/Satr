"use client";
import type { FileItem } from "@/lib/store";
import { langOf } from "@/lib/langs";
import Icon from "./Icon";

type Props = {
  files: FileItem[]; activeId: string; onSelect: (id: string) => void; onNew: () => void; onRename: (id: string) => void; onDelete: (id: string) => void;
  onDuplicate: (id: string) => void; onImport: () => void; onDownload: (id: string) => void; onShare: (id: string) => void; onSettings: () => void;
};

export default function FilesPanel(p: Props) {
  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-2 px-3 h-11 border-b border-line shrink-0">
        <h2 className="font-bold text-sm me-auto">الملفات</h2>
        <button className="btn !py-1 !px-2.5" onClick={p.onImport} aria-label="استيراد ملف"><Icon name="upload" size={15} /></button>
        <button className="btn btn-accent !py-1 !px-2.5" onClick={p.onNew}><Icon name="plus" size={15} />جديد</button>
      </div>
      <ul className="flex-1 min-h-0 overflow-auto thin p-2 space-y-1">
        {p.files.map((f) => {
          const on = f.id === p.activeId;
          return (
            <li key={f.id} className={`rounded-lg border ${on ? "border-accent bg-panel" : "border-transparent hover:bg-panel2"}`}>
              <button className="w-full text-start px-3 py-2.5 flex items-center gap-2.5" onClick={() => p.onSelect(f.id)} aria-current={on}>
                <span className="mono text-[10px] font-bold uppercase text-muted bg-panel2 rounded px-1.5 py-0.5 shrink-0 min-w-9 text-center">{langOf(f.lang).ext}</span>
                <span className="truncate font-semibold text-sm" dir="ltr">{f.name}</span>
              </button>
              {on && (
                <div className="flex flex-wrap gap-1 px-2 pb-2">
                  {([["edit", "إعادة تسمية", p.onRename], ["copy", "تكرار", p.onDuplicate], ["download", "تحميل", p.onDownload], ["share", "مشاركة", p.onShare], ["trash", "حذف", p.onDelete]] as const).map(([icon, label, fn]) => (
                    <button key={label} className="btn btn-ghost !py-1 !px-2 text-xs" onClick={() => fn(f.id)} aria-label={label} title={label}><Icon name={icon} size={14} />{label}</button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="p-2 border-t border-line shrink-0">
        <button className="btn w-full" onClick={p.onSettings}><Icon name="gear" />الإعدادات</button>
      </div>
    </div>
  );
}
