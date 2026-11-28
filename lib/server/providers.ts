// مشغّلات الأكواد البعيدة بالترتيب: مشغّل خاص (Piston) ← Compiler Explorer ← Wandbox.
export type RunIn = { code: string; stdin: string; file: string; ce?: string; wb?: string; pi?: string; std?: string };
export type RunOut = { stdout: string; stderr: string; compile: string; code: number | null; provider: string };

const sig = (ms: number) => AbortSignal.timeout(ms);
const cache = new Map<string, { t: number; v: any }>();
async function cached<T>(k: string, f: () => Promise<T>, ttl = 6 * 3600e3): Promise<T> {
  const c = cache.get(k);
  if (c && Date.now() - c.t < ttl) return c.v as T;
  const v = await f(); cache.set(k, { t: Date.now(), v }); return v;
}
const ver = (s: string) => (s.match(/\d+(?:\.\d+)*/)?.[0] ?? "0").split(".").map(Number);
const cmp = (a: number[], b: number[]) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (b[i] ?? 0) - (a[i] ?? 0); if (d) return d; } return 0; };

async function piston(i: RunIn): Promise<RunOut | null> {
  const base = process.env.RUNNER_URL;
  if (!base || !i.pi) return null;
  const r = await fetch(base.replace(/\/$/, "") + "/execute", {
    method: "POST", signal: sig(30000),
    headers: { "Content-Type": "application/json", ...(process.env.RUNNER_KEY ? { Authorization: process.env.RUNNER_KEY } : {}) },
    body: JSON.stringify({ language: i.pi, version: "*", files: [{ name: i.file, content: i.code }], stdin: i.stdin, compile_timeout: 15000, run_timeout: 10000 }),
  });
  if (!r.ok) throw new Error("runner " + r.status);
  const j = await r.json(), c = j.compile, u = j.run;
  return { stdout: u?.stdout ?? "", stderr: u?.stderr ?? "", compile: c ? `${c.stdout ?? ""}${c.stderr ?? ""}` : "", code: u?.code ?? c?.code ?? null, provider: "مشغّل خاص" };
}

const CE_PICK: Record<string, RegExp> = {
  c: /^x86-64 gcc \d/i, "c++": /^x86-64 gcc \d/i, rust: /^rustc \d+\.\d+\.\d+$/i, go: /^x86-64 gc \d/i, python: /^python \d/i, java: /^(java|jdk|openjdk) ?\d/i, csharp: /^\.?net \d|^mono \d/i,
};
async function ce(i: RunIn): Promise<RunOut | null> {
  if (!i.ce) return null;
  const list = await cached("ce:" + i.ce, async () => {
    const r = await fetch(`https://godbolt.org/api/compilers/${encodeURIComponent(i.ce!)}?fields=id,name`, { headers: { Accept: "application/json" }, signal: sig(10000) });
    if (!r.ok) throw new Error("ce list " + r.status);
    return (await r.json()) as { id: string; name: string }[];
  });
  const re = CE_PICK[i.ce];
  let pool = re ? list.filter((c) => re.test(c.name)) : list;
  if (!pool.length) pool = list;
  const comp = [...pool].sort((a, b) => cmp(ver(a.name), ver(b.name)))[0];
  if (!comp) return null;
  const r = await fetch(`https://godbolt.org/api/compiler/${comp.id}/compile`, {
    method: "POST", signal: sig(30000), headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ source: i.code, lang: i.ce, options: { userArguments: i.std ?? "", executeParameters: { args: [], stdin: i.stdin }, compilerOptions: { executorRequest: true }, filters: { execute: true } } }),
  });
  if (!r.ok) throw new Error("ce run " + r.status);
  const j = await r.json();
  const T = (a: any) => (Array.isArray(a) ? a.map((x: any) => x?.text ?? "").join("\n") : "");
  const ex = j.execResult;
  const b = ex?.buildResult ?? j.buildResult;
  const compile = [T(b?.stdout), T(b?.stderr)].filter(Boolean).join("\n");
  if (b && b.code !== 0) return { stdout: "", stderr: "", compile, code: b.code ?? 1, provider: "Compiler Explorer" };
  const src = ex ?? j;
  return { stdout: T(src.stdout), stderr: T(src.stderr), compile, code: typeof src.code === "number" ? src.code : 0, provider: "Compiler Explorer" };
}

async function wandbox(i: RunIn): Promise<RunOut | null> {
  if (!i.wb) return null;
  const list = await cached("wb", async () => {
    const r = await fetch("https://wandbox.org/api/list.json", { signal: sig(10000) });
    if (!r.ok) throw new Error("wb list " + r.status);
    return (await r.json()) as { name: string; language: string; version?: string }[];
  });
  const lang = i.wb.toLowerCase();
  let pool = list.filter((c) => c.language?.toLowerCase() === lang);
  if (!pool.length) return null;
  const stable = pool.filter((c) => !/head/i.test(c.name));
  if (stable.length) pool = stable;
  const gcc = pool.filter((c) => /^gcc/i.test(c.name));
  if (gcc.length) pool = gcc;
  const comp = [...pool].sort((a, b) => cmp(ver(a.version ?? a.name), ver(b.version ?? b.name)))[0];
  const r = await fetch("https://wandbox.org/api/compile.json", {
    method: "POST", signal: sig(30000), headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ compiler: comp.name, code: i.code, stdin: i.stdin, save: false }),
  });
  if (!r.ok) throw new Error("wb run " + r.status);
  const j = await r.json();
  return { stdout: j.program_output ?? "", stderr: j.program_error ?? "", compile: j.compiler_message ?? j.compiler_error ?? "", code: j.status !== undefined ? Number(j.status) : null, provider: "Wandbox" };
}

export async function runRemote(i: RunIn): Promise<{ ok: true; out: RunOut } | { ok: false; error: string }> {
  const errors: string[] = [];
  for (const [name, fn] of [["runner", piston], ["ce", ce], ["wandbox", wandbox]] as const) {
    try {
      const out = await fn(i);
      if (out) return { ok: true, out };
    } catch (e: any) { errors.push(`${name}: ${e?.message || e}`); console.error("run provider failed", name, e); }
  }
  return { ok: false, error: errors.length ? `المشغّلات المجانية مش متاحة حالياً (${errors.join(" | ")}). جرّب بعد شوية، أو اربط مشغّلك الخاص (RUNNER_URL) حسب الـ README.` : "اللغة دي مش مدعومة على المشغّلات المتاحة حالياً." };
}
