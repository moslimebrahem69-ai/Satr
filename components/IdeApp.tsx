"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { LANGS, langByFilename, langOf } from "@/lib/langs";
import { runFile, stopRun, type RunResult } from "@/lib/run";
import { parseDiagnostics, type Diag } from "@/lib/diag";
import { runAi, type AiAction, type AiResult } from "@/lib/ai";
import { b64decode, b64encode } from "@/lib/utils";
import { toast } from "@/lib/toast";
import Editor, { type EditorHandle } from "./Editor";
import SymbolBar from "./SymbolBar";
import OutputPanel from "./OutputPanel";
import AiPanel from "./AiPanel";
import FilesPanel from "./FilesPanel";
import NewModal from "./NewModal";
import SettingsModal from "./SettingsModal";
import Icon from "./Icon";

type View = "code" | "output" | "ai" | "files";
const NAV: [View, string, string][] = [["code", "الكود", "code"], ["output", "الناتج", "terminal"], ["ai", "AI", "sparkle"], ["files", "الملفات", "files"]];

export default function IdeApp() {
  const st = useApp();
  const { files, activeId, settings } = st;
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("code");
  const [panelTab, setPanelTab] = useState<"output" | "ai">("output");
  const [result, setResult] = useState<RunResult | null>(null);
  const [diags, setDiags] = useState<Diag[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [aiBusy, setAiBusy] = useState<AiAction | null>(null);
  const [aiRes, setAiRes] = useState<{ action: AiAction; res: AiResult; target?: string } | null>(null);
  const [aiErr, setAiErr] = useState("");
  const [modal, setModal] = useState<null | "new" | "settings">(null);
  const [kb, setKb] = useState(false);
  const editor = useRef<EditorHandle>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const file = files.find((f) => f.id === activeId) ?? files[0];
  const def = langOf(file?.lang ?? "cpp");

  useEffect(() => {
    useApp.persist.rehydrate();
    setReady(true);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    const m = location.hash.match(/^#c=(.+)$/);
    if (m) {
      try {
        const d = JSON.parse(b64decode(m[1]));
        if (typeof d.c === "string" && LANGS.some((l) => l.id === d.l)) { useApp.getState().addFile(d.l, d.c, typeof d.n === "string" ? d.n.slice(0, 60) : undefined); toast("اتفتح الكود المشارك"); }
      } catch {}
      history.replaceState(null, "", location.pathname);
    }
  }, []);

  useEffect(() => {
    const apply = () => {
      const t = useApp.getState().settings.theme;
      const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#1B1F27" : "#F6F7F9");
    };
    apply();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme, ready]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const upd = () => {
      document.documentElement.style.setProperty("--app-h", `${vv.height}px`);
      setKb(vv.height < window.innerHeight * 0.75);
      if (vv.offsetTop) window.scrollTo(0, 0);
    };
    vv.addEventListener("resize", upd); vv.addEventListener("scroll", upd); upd();
    return () => { vv.removeEventListener("resize", upd); vv.removeEventListener("scroll", upd); };
  }, []);

  useEffect(() => { setResult(null); setDiags([]); }, [activeId]);

  const lineCount = useMemo(() => (file?.content.split("\n").length ?? 1), [file?.content]);
  const hasError = !!result && !running && ((result.code !== null && result.code !== 0) || diags.some((d) => d.severity === "error"));

  if (!ready || !file) return <div className="h-dvh grid place-items-center text-accent"><Icon name="code" size={44} /></div>;

  const go = (v: View) => { setView(v); if (v === "output") setPanelTab("output"); if (v === "ai") setPanelTab("ai"); };
  const goto = (line: number) => { setView("code"); setTimeout(() => editor.current?.goto(line), 50); };

  const run = async () => {
    if (running) return;
    if (!file.content.trim()) return toast("اكتب كود الأول");
    setRunning(true); setStatus(""); setResult(null); setDiags([]); editor.current?.setDiag([]); setPanelTab("output"); setView("output");
    const total = lineCount;
    const r = await runFile(file, settings.loops, setStatus);
    const ds = parseDiagnostics(file.lang, `${r.compile}\n${r.stderr}`, total);
    setResult(r); setDiags(ds); editor.current?.setDiag(ds); setRunning(false); setStatus("");
  };
  const stop = () => { stopRun(); };

  const runAction = async (action: AiAction, extra: { target?: string; question?: string } = {}) => {
    if (aiBusy) return;
    if (!file.content.trim()) return toast("اكتب كود الأول");
    setAiBusy(action); setAiErr(""); setAiRes(null); setPanelTab("ai"); setView("ai");
    const err = result && ((result.code !== null && result.code !== 0) || result.stderr.trim()) ? `${result.compile}\n${result.stderr}`.trim() : undefined;
    try {
      const res = await runAi({ action, lang: file.lang, langLabel: def.label, code: file.content, error: err, ...extra }, settings.userKey || undefined);
      setAiRes({ action, res, target: extra.target });
    } catch (e: any) { setAiErr(e?.message || "حدث خطأ، جرّب تاني."); }
    finally { setAiBusy(null); }
  };

  const create = (lang: string, content?: string, name?: string) => { st.addFile(lang, content, name); setView("code"); };
  const rename = (id: string) => {
    const f = files.find((x) => x.id === id); if (!f) return;
    const n = prompt("الاسم الجديد للملف", f.name)?.trim();
    if (!n || !/^[^/\\]{1,60}$/.test(n)) return;
    st.updateFile(id, { name: n, lang: langByFilename(n) ?? f.lang });
  };
  const remove = (id: string) => { const f = files.find((x) => x.id === id); if (f && confirm(`تحذف الملف ${f.name}؟`)) st.removeFile(id); };
  const duplicate = (id: string) => { const f = files.find((x) => x.id === id); if (f) st.addFile(f.lang, f.content, f.name); };
  const download = (id: string) => {
    const f = files.find((x) => x.id === id); if (!f) return;
    const url = URL.createObjectURL(new Blob([f.content], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = f.name; a.click(); URL.revokeObjectURL(url);
  };
  const share = async (id: string) => {
    const f = files.find((x) => x.id === id); if (!f) return;
    const hash = b64encode(JSON.stringify({ n: f.name, l: f.lang, c: f.content }));
    if (hash.length > 7000) return toast("الكود طويل على المشاركة بلينك. حمّله كملف.");
    const url = `${location.origin}/#c=${hash}`;
    try { if (navigator.share) await navigator.share({ title: f.name, url }); else { await navigator.clipboard.writeText(url); toast("اتنسخ لينك المشاركة"); } } catch {}
  };
  const importFiles = async (list: FileList | null) => {
    if (!list) return;
    for (const f of Array.from(list).slice(0, 10)) {
      if (f.size > 300_000) { toast(`${f.name} كبير (أكتر من 300KB)`); continue; }
      st.addFile(langByFilename(f.name) ?? file.lang, await f.text(), f.name);
    }
    if (importRef.current) importRef.current.value = "";
    setView("code");
  };
  const changeLang = (id: string) => {
    const l = langOf(id), base = file.name.includes(".") ? file.name.slice(0, file.name.lastIndexOf(".")) : file.name;
    st.updateFile(file.id, { lang: id, name: `${base}.${l.ext}` });
  };

  const panel = panelTab === "ai"
    ? <AiPanel busy={aiBusy} result={aiRes} err={aiErr} currentLang={file.lang} onAction={runAction}
      onApply={(code) => { editor.current?.replaceAll(code); setView("code"); toast("اتطبّق التعديل (تراجع بـ Ctrl+Z)"); }}
      onNewFile={(code) => { const target = aiRes?.target ? LANGS.find((l) => l.label === aiRes.target)?.id : undefined; create(aiRes?.action === "convert" && target ? target : file.lang, code); }}
      onGoto={goto} />
    : <OutputPanel file={file} result={result} running={running} status={status} diags={diags} loops={settings.loops} hasError={hasError}
        onStdin={(v) => st.updateFile(file.id, { stdin: v })} onLoops={(n) => st.setSettings({ loops: n })} onGoto={goto} onAi={runAction} />;

  return (
    <div className="flex flex-col overflow-hidden" style={{ height: "var(--app-h, 100dvh)" }}>
      <header className="flex items-center gap-2 px-2.5 md:px-3 h-12 shrink-0 border-b border-line bg-panel pt-[env(safe-area-inset-top)] box-content">
        <span className="hidden md:flex items-center gap-2 font-bold text-lg me-3"><span className="grid place-items-center w-7 h-7 rounded-lg bg-accent text-accent-fg"><Icon name="code" size={16} /></span>سطر</span>
        <span className="md:hidden grid place-items-center w-8 h-8 rounded-lg bg-accent text-accent-fg shrink-0"><Icon name="code" size={16} /></span>
        <div className="min-w-0 flex items-center gap-1.5">
          <span className="font-semibold text-sm truncate max-w-[34vw] md:max-w-[16rem]" dir="ltr">{file.name}</span>
          <select value={file.lang} onChange={(e) => changeLang(e.target.value)} aria-label="لغة الملف" className="bg-transparent border border-line rounded-md text-xs py-1 px-1.5 text-muted max-w-[7.5rem]">
            {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
        <div className="flex-1" />
        <button className="btn hidden md:inline-flex" onClick={() => runAction("analyze")} disabled={!!aiBusy}><Icon name="sparkle" size={16} />تحليل</button>
        {running ? <button className="btn" onClick={stop}><Icon name="stop" size={14} fill />إيقاف</button>
          : <button className="btn btn-accent" onClick={run} aria-label="تشغيل"><Icon name="play" size={14} fill />تشغيل<kbd className="hidden md:inline text-[10px] opacity-70 mono ms-1">Ctrl+↵</kbd></button>}
        <button className="btn btn-ghost !px-2" onClick={() => setModal("settings")} aria-label="الإعدادات"><Icon name="gear" /></button>
      </header>

      <div className="flex-1 min-h-0 md:grid md:grid-cols-[230px_minmax(0,1fr)_minmax(340px,36%)] flex flex-col">
        <aside className={`${view === "files" ? "flex-1 min-h-0 block" : "hidden"} md:block md:border-e border-line bg-panel min-h-0`}>
          <FilesPanel files={files} activeId={file.id} onSelect={(id) => { st.setActive(id); setView("code"); }} onNew={() => setModal("new")} onRename={rename} onDelete={remove}
            onDuplicate={duplicate} onImport={() => importRef.current?.click()} onDownload={download} onShare={share} onSettings={() => setModal("settings")} />
        </aside>

        <main className={`${view === "code" ? "flex" : "hidden"} md:flex flex-col flex-1 min-h-0 min-w-0`}>
          <div className="flex-1 min-h-0">
            <Editor key={file.id} ref={editor} lang={file.lang} value={file.content} onChange={(v) => st.updateFile(file.id, { content: v })} onRun={run} fontSize={settings.fontSize} wrap={settings.wrap} tab={settings.tab} />
          </div>
          <SymbolBar tab={settings.tab} onInsert={(t, b) => editor.current?.insert(t, b)} onUndo={() => editor.current?.undo()} onRedo={() => editor.current?.redo()} />
        </main>

        <section className={`${view === "output" || view === "ai" ? "flex" : "hidden"} md:flex flex-col flex-1 min-h-0 md:border-s border-line bg-bg`}>
          <div className="hidden md:flex gap-1.5 px-3 h-11 items-center border-b border-line bg-panel shrink-0">
            <button className="chip" aria-pressed={panelTab === "output"} onClick={() => setPanelTab("output")}><Icon name="terminal" size={14} />الناتج</button>
            <button className="chip" aria-pressed={panelTab === "ai"} onClick={() => setPanelTab("ai")}><Icon name="sparkle" size={14} />الذكاء الاصطناعي</button>
          </div>
          <div className="flex-1 min-h-0">{panel}</div>
        </section>
      </div>

      <nav className={`${kb ? "hidden" : "grid"} md:hidden grid-cols-4 shrink-0 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)]`} aria-label="التنقل">
        {NAV.map(([id, label, icon]) => (
          <button key={id} onClick={() => go(id)} aria-current={view === id} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${view === id ? "text-accent" : "text-muted"}`}>
            <Icon name={icon} size={20} />{label}
          </button>
        ))}
      </nav>

      <input ref={importRef} type="file" multiple className="hidden" onChange={(e) => importFiles(e.target.files)} />
      {modal === "new" && <NewModal onClose={() => setModal(null)} onCreate={create} />}
      {modal === "settings" && <SettingsModal onClose={() => setModal(null)} />}
    </div>
  );
}
