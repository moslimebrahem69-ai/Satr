import { NextRequest, NextResponse } from "next/server";
import { buildAiBody, parseAiJson, sanitizeAi, type AiAction } from "@/lib/ai";
import { generate } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

const hits = new Map<string, { n: number; t: number }>();
const LIMIT = 15, WINDOW = 10 * 60 * 1000;
function limited(ip: string) {
  const now = Date.now(), h = hits.get(ip);
  if (!h || now - h.t > WINDOW) { hits.set(ip, { n: 1, t: now }); return false; }
  return ++h.n > LIMIT;
}
const err = (m: string, s: number) => NextResponse.json({ error: m }, { status: s });
const ACTIONS: AiAction[] = ["analyze", "explain", "fix", "optimize", "comment", "tests", "convert", "ask"];

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return err("الذكاء الاصطناعي غير مفعّل على الموقع حالياً. تقدر تستخدم مفتاحك الخاص من الإعدادات.", 500);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return err("عدد الطلبات كبير، جرّب بعد دقائق أو استخدم مفتاحك الخاص من الإعدادات.", 429);
  let b: any;
  try { b = await req.json(); } catch { return err("طلب غير صالح.", 400); }
  if (!ACTIONS.includes(b?.action)) return err("إجراء غير معروف.", 400);
  if (typeof b.code !== "string" || !b.code.trim()) return err("اكتب كود الأول.", 400);
  const out = await generate(buildAiBody({
    action: b.action, lang: String(b.lang ?? "").slice(0, 30), langLabel: String(b.langLabel ?? b.lang ?? "").slice(0, 40), code: b.code,
    error: typeof b.error === "string" ? b.error : undefined, target: typeof b.target === "string" ? b.target.slice(0, 40) : undefined, question: typeof b.question === "string" ? b.question : undefined,
  }), key, process.env.GEMINI_MODEL);
  if (!out.ok) return err(out.message, 502);
  try { return NextResponse.json({ result: sanitizeAi(parseAiJson(out.text)) }); }
  catch (e: any) { return err(e?.message || "تعذّر قراءة رد الذكاء الاصطناعي.", 502); }
}
