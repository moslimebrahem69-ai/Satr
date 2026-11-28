"use client";
import { useState } from "react";
import { GROUPS, LANGS } from "@/lib/langs";
import { TEMPLATES, TEMPLATE_CATS } from "@/lib/templates";
import Icon from "./Icon";

export default function NewModal({ onClose, onCreate }: { onClose: () => void; onCreate: (lang: string, content?: string, name?: string) => void }) {
  const [tab, setTab] = useState<"lang" | "tpl">("lang");
  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-end md:items-center justify-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="ملف جديد">
      <div className="sheet bg-bg border border-line w-full md:max-w-2xl rounded-t-2xl md:rounded-2xl max-h-[88dvh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 p-3 border-b border-line">
          <div className="flex gap-1.5 me-auto">
            <button className="chip" aria-pressed={tab === "lang"} onClick={() => setTab("lang")}>لغة</button>
            <button className="chip" aria-pressed={tab === "tpl"} onClick={() => setTab("tpl")}>قوالب جاهزة</button>
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="p-1.5"><Icon name="close" /></button>
        </div>
        <div className="overflow-auto thin p-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {tab === "lang" ? (
            Object.entries(GROUPS).map(([g, label]) => (
              <section key={g} className="mb-4">
                <h3 className="text-xs font-bold text-muted mb-2">{label}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {LANGS.filter((l) => l.group === g).map((l) => (
                    <button key={l.id} className="btn !justify-between" onClick={() => { onCreate(l.id); onClose(); }}>
                      <span>{l.label}</span><span className="mono text-[10px] text-muted">.{l.ext}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))
          ) : (
            TEMPLATE_CATS.map((c) => (
              <section key={c} className="mb-4">
                <h3 className="text-xs font-bold text-muted mb-2">{c}</h3>
                <div className="space-y-2">
                  {TEMPLATES.filter((t) => t.cat === c).map((t) => (
                    <button key={t.id} className="w-full text-start rounded-xl border border-line bg-panel p-3 hover:bg-panel2" onClick={() => { onCreate(t.lang, t.code); onClose(); }}>
                      <p className="font-semibold text-sm">{t.title}</p>
                      <p className="text-xs text-muted mt-0.5">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
