// تشغيل JavaScript وPython داخل المتصفح (Web Worker) مع مهلة وإيقاف.
export type LocalOut = { stdout: string; stderr: string; code: number; ms: number };

const JS_WORKER = `
self.onmessage = async function (e) {
  var code = e.data.code, lines = String(e.data.stdin || "").split(/\\r?\\n/), li = 0;
  function fmt(a) { return a.map(function (x) { if (typeof x === "string") return x; try { return (typeof x === "object" && x !== null) ? JSON.stringify(x, null, 2) : String(x); } catch (_) { return String(x); } }).join(" "); }
  function out(t, s) { self.postMessage({ type: t, text: s }); }
  var con = { log: function () { out("out", fmt([].slice.call(arguments))); }, info: function () { out("out", fmt([].slice.call(arguments))); },
    warn: function () { out("err", fmt([].slice.call(arguments))); }, error: function () { out("err", fmt([].slice.call(arguments))); } };
  function readline() { return li < lines.length ? lines[li++] : null; }
  function prompt(m) { if (m) out("out", String(m)); return readline(); }
  try {
    var AF = Object.getPrototypeOf(async function () {}).constructor;
    var f = new AF("console", "readline", "input", "prompt", code);
    await f(con, readline, readline, prompt);
    self.postMessage({ type: "done", code: 0 });
  } catch (err) { out("err", String((err && err.stack) || err)); self.postMessage({ type: "done", code: 1 }); }
};`;

const PY_WORKER = `
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
var py = null;
self.onmessage = async function (e) {
  try {
    if (!py) { self.postMessage({ type: "status", text: "جاري تحميل Python لأول مرة (حوالي 10MB)..." }); py = await loadPyodide(); }
    var lines = String(e.data.stdin || "").split(/\\r?\\n/), i = 0;
    py.setStdin({ stdin: function () { return i < lines.length ? lines[i++] : undefined; } });
    py.setStdout({ batched: function (s) { self.postMessage({ type: "out", text: s }); } });
    py.setStderr({ batched: function (s) { self.postMessage({ type: "err", text: s }); } });
    try { await py.loadPackagesFromImports(e.data.code); } catch (_) {}
    await py.runPythonAsync(e.data.code);
    self.postMessage({ type: "done", code: 0 });
  } catch (err) { self.postMessage({ type: "err", text: String((err && err.message) || err) }); self.postMessage({ type: "done", code: 1 }); }
};`;

const workers: Record<string, Worker | null> = { js: null, py: null };
let current: { kind: string; stop: () => void } | null = null;

function get(kind: "js" | "py") {
  if (!workers[kind]) workers[kind] = new Worker(URL.createObjectURL(new Blob([kind === "js" ? JS_WORKER : PY_WORKER], { type: "text/javascript" })));
  return workers[kind]!;
}

export function stopLocal() { current?.stop(); }

export function runLocal(kind: "js" | "py", code: string, stdin: string, onStatus?: (s: string) => void): Promise<LocalOut> {
  return new Promise((resolve) => {
    const start = performance.now();
    let stdout = "", stderr = "", finished = false;
    const w = get(kind);
    const finish = (code: number, extra = "") => {
      if (finished) return;
      finished = true; clearTimeout(timer); current = null; w.onmessage = null; w.onerror = null;
      if (extra) stderr += (stderr && !stderr.endsWith("\n") ? "\n" : "") + extra;
      resolve({ stdout, stderr, code, ms: Math.round(performance.now() - start) });
    };
    const kill = (msg: string) => { w.terminate(); workers[kind] = null; finish(124, msg); };
    // Python: أول تحميل ممكن ياخد وقت، فالمهلة بتبدأ بعد ما يجهز
    let timer = setTimeout(() => kill(kind === "py" ? "انتهت المهلة (60 ثانية). لو دي أول مرة، النت بطيء في تحميل Python." : "انتهت المهلة (10 ثواني). في حلقة لا نهائية؟"), kind === "py" ? 60000 : 10000);
    current = { kind, stop: () => kill("اتوقّف التشغيل.") };
    w.onmessage = (e: MessageEvent) => {
      const d = e.data;
      if (d.type === "out") stdout += d.text + "\n";
      else if (d.type === "err") stderr += d.text + "\n";
      else if (d.type === "status") onStatus?.(d.text);
      else if (d.type === "done") finish(d.code);
      if (kind === "py" && (d.type === "out" || d.type === "err")) { clearTimeout(timer); timer = setTimeout(() => kill("انتهت المهلة (20 ثانية)."), 20000); }
    };
    w.onerror = (e) => finish(1, "خطأ في المشغّل: " + (e.message || "غير معروف"));
    w.postMessage({ code, stdin });
  });
}
