import type { FileItem } from "./store";
import { langOf } from "./langs";
import { wrapArduino } from "./arduino";
import { runLocal, stopLocal } from "./local";

export type RunResult = { stdout: string; stderr: string; compile: string; code: number | null; ms: number; provider: string; html?: string; note?: string };

let ctrl: AbortController | null = null;
export function stopRun() { stopLocal(); ctrl?.abort(); }

export async function runFile(f: FileItem, loops: number, onStatus?: (s: string) => void): Promise<RunResult> {
  const def = langOf(f.lang), t0 = performance.now();
  const base = { stdout: "", stderr: "", compile: "", code: 0 as number | null, ms: 0, provider: "" };
  if (def.run === "none") return { ...base, code: null, note: `${def.label} للتلوين والكتابة فقط، مفيش تشغيل ليها حالياً. ممكن تستخدم «حلّل» أو «اشرح» من تبويب AI.` };
  if (def.run === "html") return { ...base, provider: "المتصفح", html: f.content };
  if (def.run === "json") {
    try { const v = JSON.parse(f.content); return { ...base, provider: "المتصفح", stdout: JSON.stringify(v, null, 2) + "\n", ms: Math.round(performance.now() - t0) }; }
    catch (e: any) { return { ...base, provider: "المتصفح", code: 1, stderr: `JSON غير صالح: ${e.message}\n` }; }
  }
  if (def.run === "local-js" || def.run === "local-py") {
    const r = await runLocal(def.run === "local-js" ? "js" : "py", f.content, f.stdin, onStatus);
    return { ...base, ...r, provider: def.run === "local-js" ? "المتصفح (JS)" : "المتصفح (Pyodide)" };
  }
  ctrl = new AbortController();
  const code = f.lang === "arduino" ? wrapArduino(f.content, loops) : f.content;
  const file = f.lang === "java" ? "Main.java" : def.file.replace(/\.ino$/, ".cpp");
  try {
    onStatus?.("جاري الترجمة والتشغيل على المشغّل البعيد...");
    const res = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
      body: JSON.stringify({ lang: def.id === "arduino" ? "cpp" : def.id, code, stdin: f.stdin, file }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return { ...base, code: null, stderr: d.error || "تعذّر التشغيل.", ms: Math.round(performance.now() - t0) };
    return { stdout: d.stdout || "", stderr: d.stderr || "", compile: d.compile || "", code: d.code ?? null, ms: Math.round(performance.now() - t0), provider: d.provider || "" };
  } catch (e: any) {
    return { ...base, code: null, stderr: e?.name === "AbortError" ? "اتوقّف التشغيل." : "مفيش اتصال بالمشغّل. اتأكد من الإنترنت وجرّب تاني.", ms: Math.round(performance.now() - t0) };
  }
}
