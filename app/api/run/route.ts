import { NextRequest, NextResponse } from "next/server";
import { langOf } from "@/lib/langs";
import { runRemote } from "@/lib/server/providers";

export const runtime = "nodejs";
export const maxDuration = 60;

const hits = new Map<string, { n: number; t: number }>();
const LIMIT = 30, WINDOW = 10 * 60 * 1000;
function limited(ip: string) {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > WINDOW) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > LIMIT;
}
const err = (m: string, s: number) => NextResponse.json({ error: m }, { status: s });

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return err("عدد مرات التشغيل كبير، جرّب بعد دقائق.", 429);
  let b: any;
  try { b = await req.json(); } catch { return err("طلب غير صالح.", 400); }
  const def = langOf(String(b?.lang));
  if (def.id !== b?.lang || def.run !== "remote") return err("اللغة دي مش مدعومة للتشغيل البعيد.", 400);
  const code = typeof b.code === "string" ? b.code : "", stdin = typeof b.stdin === "string" ? b.stdin : "";
  if (!code.trim()) return err("اكتب كود الأول.", 400);
  if (code.length > 120000 || stdin.length > 20000) return err("الكود أو الإدخال أكبر من الحد المسموح.", 400);
  const file = typeof b.file === "string" && /^[\w.-]{1,40}$/.test(b.file) ? b.file : def.file;
  const res = await runRemote({ code, stdin, file, ce: def.ce, wb: def.wb, pi: def.pi, std: def.std });
  if (!res.ok) return err(res.error, 502);
  const o = res.out;
  return NextResponse.json({ stdout: o.stdout.slice(0, 100000), stderr: o.stderr.slice(0, 50000), compile: o.compile.slice(0, 50000), code: o.code, provider: o.provider });
}
