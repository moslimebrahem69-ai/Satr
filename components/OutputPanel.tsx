"use client";
import type { FileItem } from "@/lib/store";
import type { RunResult } from "@/lib/run";
import type { Diag } from "@/lib/diag";
import type { AiAction } from "@/lib/ai";
import { langOf } from "@/lib/langs";
import Icon from "./Icon";

type Props = {
  file: FileItem; result: RunResult | null; running: boolean; status: string; diags: Diag[]; loops: number; hasError: boolean;
  onStdin: (v: string) => void; onLoops: (n: number) => void; onGoto: (line: number) => void; onAi: (a: AiAction, extra?: { question?: string }) => void;
};

function Block({ title, text, tone }: { title: string; text: string; tone?: "err" }) {
  if (!text.trim()) return null;
  return (
    <section className="mb-3">
      <h3 className={`text-xs font-bold mb-1 ${tone === "err" ? "text-err" : "text-muted"}`}>{title}</h3>
      <pre className={`out rounded-lg border border-line p-3 bg-panel ${tone === "err" ? "text-err" : ""}`}>{text}</pre>
    </section>
  );
}

export default function OutputPanel({ file, result, running, status, diags, loops, hasError, onStdin, onLoops, onGoto, onAi }: Props) {
  const def = langOf(file.lang);
  const ok = result && result.code === 0;
  return (
    <div className="flex flex-col h-full min-h-0">
      {def.run !== "html" && def.run !== "none" && (
        file.lang === "arduino" ? (
          <label className="flex items-center gap-3 px-3 py-2 border-b border-line text-sm">
            <span className="text-muted">عدد دورات loop()</span>
            <input type="number" min={1} max={200} value={loops} onChange={(e) => onLoops(Math.max(1, Math.min(200, Number(e.target.value) || 1)))} className="field !w-20 !py-1 text-center" />
          </label>
        ) : (
          <label className="block px-3 py-2 border-b border-line">
            <span className="block text-xs font-bold text-muted mb-1">الإدخال (stdin): اللي هيقراه البرنامج من cin / input() / scanf</span>
            <textarea value={file.stdin} onChange={(e) => onStdin(e.target.value)} rows={2} className="field mono !text-sm" dir="ltr" placeholder="مثال: 5" spellCheck={false} />
          </label>
        )
      )}

      <div className="flex-1 min-h-0 overflow-auto thin p-3">
        {running && <p role="status" className="text-sm text-muted flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent animate-pulse" />{status || "جاري التشغيل..."}</p>}
        {!running && !result && <p className="text-sm text-muted leading-relaxed">اضغط «تشغيل» (أو Ctrl+Enter) وهيظهر الناتج هنا.</p>}

        {!running && result && (
          <>
            {result.html !== undefined ? (
              <iframe title="معاينة" sandbox="allow-scripts allow-modals allow-forms" srcDoc={result.html} className="w-full min-h-[60vh] h-full rounded-lg border border-line bg-white" />
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {result.code !== null && <span className={`chip ${ok ? "text-ok" : "text-err"}`}>{ok ? "نجح" : `انتهى برمز ${result.code}`}</span>}
                  {result.provider && <span className="chip text-muted">{result.provider}</span>}
                  {result.ms > 0 && <span className="chip text-muted mono">{result.ms} ms</span>}
                </div>
                {result.note && <p className="text-sm text-muted leading-relaxed mb-3">{result.note}</p>}
                <Block title="الترجمة (Compiler)" text={result.compile} tone={result.code !== 0 && result.compile ? "err" : undefined} />
                <Block title="الناتج" text={result.stdout} />
                <Block title="أخطاء التشغيل" text={result.stderr} tone="err" />
                {!result.stdout.trim() && !result.stderr.trim() && !result.compile.trim() && !result.note && <p className="text-sm text-muted">البرنامج خلص من غير أي ناتج.</p>}
              </>
            )}

            {diags.length > 0 && (
              <section className="mt-1 mb-3">
                <h3 className="text-xs font-bold text-muted mb-1">المشاكل ({diags.length})</h3>
                <ul className="space-y-1">
                  {diags.map((d, i) => (
                    <li key={i}>
                      <button onClick={() => onGoto(d.line)} className="w-full text-start flex gap-2 rounded-lg border border-line bg-panel px-2.5 py-2 text-sm hover:bg-panel2">
                        <span className={`mono text-xs mt-0.5 shrink-0 ${d.severity === "error" ? "text-err" : "text-warn"}`}>سطر {d.line}</span>
                        <span className="min-w-0 break-words" dir="auto">{d.message}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasError && (
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-accent" onClick={() => onAi("fix")}><Icon name="sparkle" />صلّحه بالـ AI</button>
                <button className="btn" onClick={() => onAi("ask", { question: "اشرح سبب الخطأ ده بكلام بسيط وإزاي أتجنبه." })}><Icon name="bug" />اشرح الخطأ</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
