"use client";
import { useState } from "react";
import type { AiAction, AiResult } from "@/lib/ai";
import { LANGS } from "@/lib/langs";
import { toast } from "@/lib/toast";
import Icon from "./Icon";

type Props = {
  busy: AiAction | null; result: { action: AiAction; res: AiResult } | null; err: string; currentLang: string;
  onAction: (a: AiAction, extra?: { target?: string; question?: string }) => void; onApply: (code: string) => void; onNewFile: (code: string) => void; onGoto: (line: number) => void;
};

const ACTIONS: [AiAction, string][] = [
  ["analyze", "تحليل شامل"], ["explain", "اشرح الكود"], ["fix", "صلّح الأخطاء"], ["optimize", "حسّن الأداء"], ["comment", "أضف تعليقات"], ["tests", "اكتب اختبارات"],
];
const SEV: Record<string, string> = { error: "text-err", warning: "text-warn", info: "text-muted" };
const SEV_L: Record<string, string> = { error: "خطأ", warning: "تحذير", info: "ملاحظة" };

export default function AiPanel({ busy, result, err, currentLang, onAction, onApply, onNewFile, onGoto }: Props) {
  const [target, setTarget] = useState(currentLang === "python" ? "cpp" : "python");
  const [q, setQ] = useState("");
  const r = result?.res;
  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3 border-b border-line space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          {ACTIONS.map(([id, label]) => <button key={id} className="btn !justify-start" disabled={!!busy} onClick={() => onAction(id)}><Icon name="sparkle" size={15} />{label}</button>)}
        </div>
        <div className="flex gap-2">
          <select className="field !py-1.5 !text-sm" value={target} onChange={(e) => setTarget(e.target.value)} aria-label="اللغة المطلوبة">
            {LANGS.filter((l) => l.id !== currentLang && l.id !== "arduino").map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
          <button className="btn shrink-0" disabled={!!busy} onClick={() => onAction("convert", { target: LANGS.find((l) => l.id === target)?.label })}>حوّل</button>
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { onAction("ask", { question: q.trim() }); setQ(""); } }}>
          <input className="field !py-1.5 !text-sm" placeholder="اسأل عن الكود..." value={q} onChange={(e) => setQ(e.target.value)} maxLength={600} aria-label="سؤال" />
          <button className="btn btn-accent shrink-0" disabled={!!busy || !q.trim()}>اسأل</button>
        </form>
      </div>

      <div className="flex-1 min-h-0 overflow-auto thin p-3">
        {busy && <p role="status" className="text-sm text-muted flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent animate-pulse" />بنحلل الكود...</p>}
        {err && !busy && <p role="alert" className="text-sm rounded-lg border border-line bg-panel p-3 text-err leading-relaxed">{err}</p>}
        {!busy && !err && !r && <p className="text-sm text-muted leading-relaxed">اختار إجراء من فوق. الذكاء الاصطناعي بيقرأ الكود الحالي (والخطأ لو فيه) ويرجّعلك تحليل بأرقام الأسطر وكود مصحّح تقدر تطبّقه بضغطة. النتايج إرشادية وممكن تغلط، فاختبر الكود بعد أي تعديل.</p>}

        {!busy && r && (
          <div className="space-y-3">
            {r.summary && <p className="leading-loose text-[0.95rem] whitespace-pre-line">{r.summary}</p>}
            {r.complexity && <p className="text-sm rounded-lg border border-line bg-panel px-3 py-2"><b>التعقيد: </b>{r.complexity}</p>}
            {r.issues.length > 0 && (
              <ul className="space-y-2">
                {r.issues.map((i, k) => (
                  <li key={k} className="rounded-lg border border-line bg-panel p-3">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className={`font-bold ${SEV[i.severity]}`}>{SEV_L[i.severity]}</span>
                      {i.line > 0 && <button className="mono text-accent underline" onClick={() => onGoto(i.line)}>سطر {i.line}</button>}
                    </div>
                    <p className="font-semibold text-sm">{i.title}</p>
                    {i.detail && <p className="text-sm text-muted mt-1 leading-relaxed">{i.detail}</p>}
                    {i.suggestion && <p className="text-sm mt-1.5 leading-relaxed"><b>الحل: </b>{i.suggestion}</p>}
                  </li>
                ))}
              </ul>
            )}
            {r.notes.length > 0 && <ul className="list-disc ms-5 space-y-1.5 text-sm leading-relaxed">{r.notes.map((n, k) => <li key={k}>{n}</li>)}</ul>}
            {r.code && (
              <section>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h3 className="text-xs font-bold text-muted me-auto">الكود المقترح</h3>
                  {result!.action !== "convert" && result!.action !== "tests" && <button className="btn !py-1 !px-2.5 btn-accent" onClick={() => onApply(r.code)}><Icon name="check" size={14} />طبّق على المحرر</button>}
                  <button className="btn !py-1 !px-2.5" onClick={() => onNewFile(r.code)}><Icon name="plus" size={14} />ملف جديد</button>
                  <button className="btn !py-1 !px-2.5" onClick={async () => { try { await navigator.clipboard.writeText(r.code); toast("اتنسخ الكود"); } catch { toast("تعذّر النسخ"); } }}><Icon name="copy" size={14} />نسخ</button>
                </div>
                <pre className="out rounded-lg border border-line bg-panel p-3 max-h-[50vh] overflow-auto thin">{r.code}</pre>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
