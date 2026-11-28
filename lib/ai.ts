import { generate } from "./gemini";
import { clip, numbered } from "./utils";

export type AiAction = "analyze" | "explain" | "fix" | "optimize" | "comment" | "tests" | "convert" | "ask";
export type Issue = { line: number; severity: "error" | "warning" | "info"; title: string; detail: string; suggestion: string };
export type AiResult = { summary: string; issues: Issue[]; code: string; notes: string[]; complexity: string };
export type AiParams = { action: AiAction; lang: string; langLabel: string; code: string; error?: string; target?: string; question?: string };

const SYSTEM = `أنت مهندس برمجيات خبير ومعلّم صبور لطلاب هندسة الميكاترونيكس وتكنولوجيا الحاسب.
القواعد:
- اشرح بالعربية المبسطة، واترك الكود وأسماء المتغيرات والمصطلحات التقنية بالإنجليزية.
- أرقام الأسطر المرفقة للإشارة فقط. لا تضمّن أرقام الأسطر في أي كود تُرجعه.
- أي كود تُرجعه يجب أن يكون كاملاً وقابلاً للتشغيل وبنفس اللغة، ويحافظ على سلوك البرنامج الأصلي ما لم يُطلب غير ذلك.
- لا تختلق أخطاء. لو الكود سليم قل ذلك بوضوح. وإن لم تكن متأكداً من شيء اذكر ذلك.
- فرّق بين الخطأ الفعلي (error) والتحذير (warning) والملاحظة (info).`;

const str = { type: "STRING" };
export const SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: str,
    issues: { type: "ARRAY", items: { type: "OBJECT", properties: { line: { type: "INTEGER" }, severity: { type: "STRING", enum: ["error", "warning", "info"] }, title: str, detail: str, suggestion: str }, required: ["line", "severity", "title", "detail", "suggestion"] } },
    code: str, notes: { type: "ARRAY", items: str }, complexity: str,
  },
  required: ["summary", "issues", "code", "notes", "complexity"],
};

const TASK: Record<AiAction, string> = {
  analyze: "افحص الكود فحصاً شاملاً: أخطاء منطقية أو وقت التشغيل أو إدارة ذاكرة أو سلوك غير معرّف، ثم مشاكل أمان، ثم جودة وأسلوب. رتّب issues من الأهم. في complexity اذكر التعقيد الزمني والمكاني. ضع في code النسخة المصحّحة كاملة لو وُجدت مشاكل (وإلا سلسلة فارغة). في notes نصائح تحسين مختصرة.",
  explain: "اشرح الكود لطالب مبتدئ خطوة بخطوة: ماذا يفعل البرنامج عموماً في summary، ثم في notes كل عنصر بصيغة «سطر X: ...» للأجزاء المهمة. اترك issues وcode فارغين.",
  fix: "المستخدم يواجه خطأ. حدّد سبب الخطأ في summary بكلام بسيط، وضع الموضع في issues، وضع في code الكود المصحّح كاملاً. في notes اشرح ما تغيّر ولماذا.",
  optimize: "حسّن الكود من حيث الأداء والقراءة بدون تغيير السلوك. في summary اذكر ما تحسّن، وفي complexity قارن قبل وبعد، وضع في code النسخة المحسّنة كاملة، وفي notes سبب كل تعديل.",
  comment: "أضف تعليقات توضيحية مفيدة بالعربية (مع إبقاء المصطلحات بالإنجليزية) داخل الكود دون تغيير منطقه. ضع النتيجة كاملة في code، وفي summary جملة واحدة.",
  tests: "اكتب اختبارات للكود بنفس اللغة (assert أو إطار الاختبار الأبسط المتاح، وقابلة للتشغيل في ملف واحد مع main إن لزم) تغطي الحالات العادية والحدية. ضع الاختبارات في code، وفي notes ماذا تغطي.",
  convert: "حوّل الكود للغة المطلوبة مع الحفاظ على السلوك واستخدام أسلوب اللغة الهدف. ضع الكود كاملاً في code، وفي notes أهم الفروق.",
  ask: "أجب عن سؤال المستخدم بخصوص هذا الكود بوضوح في summary. ضع code فقط لو احتاج الجواب كوداً.",
};

export function buildAiBody(p: AiParams) {
  const parts = [
    `اللغة: ${p.langLabel}`,
    `المهمة: ${TASK[p.action]}`,
    p.action === "convert" ? `اللغة المطلوبة: ${p.target}` : "",
    p.action === "ask" ? `سؤال المستخدم: ${clip(p.question || "", 600)}` : "",
    p.error ? `مخرجات الخطأ/التشغيل:\n${clip(p.error, 5000)}` : "",
    `الكود (مع أرقام الأسطر):\n${numbered(clip(p.code, 40000))}`,
  ].filter(Boolean);
  return {
    systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ role: "user", parts: [{ text: parts.join("\n\n") }] }],
    generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA },
  };
}

function parseJson(text: string): any {
  try { return JSON.parse(text); } catch {}
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(text.slice(a, b + 1)); } catch {} }
  throw new Error("رد الذكاء الاصطناعي غير مفهوم، جرّب مرة أخرى.");
}

export function sanitizeAi(raw: any): AiResult {
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const issues: Issue[] = Array.isArray(raw?.issues)
    ? raw.issues.slice(0, 25).map((i: any) => ({ line: Math.max(0, Math.round(Number(i?.line) || 0)), severity: ["error", "warning", "info"].includes(i?.severity) ? i.severity : "info", title: s(i?.title).trim(), detail: s(i?.detail).trim(), suggestion: s(i?.suggestion).trim() })).filter((i: Issue) => i.title)
    : [];
  const code = s(raw?.code).replace(/^```[\w+#-]*\n/, "").replace(/\n```\s*$/, "");
  return { summary: s(raw?.summary).trim(), issues, code, notes: Array.isArray(raw?.notes) ? raw.notes.map(s).map((x: string) => x.trim()).filter(Boolean).slice(0, 15) : [], complexity: s(raw?.complexity).trim() };
}

export async function runAi(p: AiParams, key?: string): Promise<AiResult> {
  if (key) {
    const out = await generate(buildAiBody(p), key);
    if (!out.ok) throw new Error(out.message);
    return sanitizeAi(parseJson(out.text));
  }
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "حدث خطأ، جرّب تاني.");
  return d.result;
}

export { parseJson as parseAiJson };
