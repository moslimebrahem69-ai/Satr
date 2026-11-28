"use client";
import Icon from "./Icon";

const KEYS: [string, string, number][] = [
  ["{}", "{}", 1], ["()", "()", 1], ["[]", "[]", 1], ['""', '""', 1], [";", ";", 0], ["=", "=", 0], ["<", "<", 0], [">", ">", 0],
  ["+", "+", 0], ["-", "-", 0], ["*", "*", 0], ["/", "/", 0], ["&", "&", 0], ["|", "|", 0], ["!", "!", 0], ["#", "#", 0], [":", ":", 0],
  [",", ",", 0], [".", ".", 0], ["_", "_", 0], ["\\", "\\", 0], ["%", "%", 0], ["{", "{", 0], ["}", "}", 0], ["(", "(", 0], [")", ")", 0],
];

export default function SymbolBar({ tab, onInsert, onUndo, onRedo }: { tab: number; onInsert: (t: string, back?: number) => void; onUndo: () => void; onRedo: () => void }) {
  const press = (fn: () => void) => ({ onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); fn(); } });
  const base = "h-9 min-w-9 px-2.5 rounded-md border border-line bg-panel text-ink mono text-sm shrink-0 grid place-items-center active:bg-panel2";
  return (
    <div className="md:hidden scroll-x flex gap-1.5 px-2 py-1.5 border-t border-line bg-panel2" dir="ltr" aria-label="رموز البرمجة">
      <button className={base} aria-label="تراجع" {...press(onUndo)}><Icon name="undo" size={16} /></button>
      <button className={base} aria-label="إعادة" {...press(onRedo)}><Icon name="redo" size={16} /></button>
      <button className={`${base} font-semibold`} aria-label="Tab" {...press(() => onInsert(" ".repeat(tab)))}>Tab</button>
      {KEYS.map(([label, text, back]) => <button key={label} className={base} {...press(() => onInsert(text, back))}>{label}</button>)}
    </div>
  );
}
