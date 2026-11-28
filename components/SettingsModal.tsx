"use client";
import { useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { LINKS } from "@/lib/brand";
import { toast } from "@/lib/toast";
import Icon from "./Icon";

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const st = useApp();
  const s = st.settings;
  const [key, setKey] = useState(s.userKey);
  const file = useRef<HTMLInputElement>(null);
  const Seg = <T extends string | number>({ value, opts, set }: { value: T; opts: [T, string][]; set: (v: T) => void }) => (
    <div className="flex flex-wrap gap-1.5">{opts.map(([v, l]) => <button key={String(v)} className="chip" aria-pressed={value === v} onClick={() => set(v)}>{l}</button>)}</div>
  );
  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([st.exportData()], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `satr-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (f?: File) => {
    if (!f) return;
    if (!confirm("الاستيراد هيستبدل ملفاتك الحالية. متأكد؟")) return;
    toast(st.importData(await f.text()) ? "اتستورد النسخة الاحتياطية" : "الملف غير صالح");
    if (file.current) file.current.value = "";
  };
  return (
    <div className="fixed inset-0 z-[80] bg-black/40 flex items-end md:items-center justify-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="الإعدادات">
      <div className="sheet bg-bg border border-line w-full md:max-w-xl rounded-t-2xl md:rounded-2xl max-h-[90dvh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center p-3 border-b border-line"><h2 className="font-bold me-auto">الإعدادات</h2><button onClick={onClose} aria-label="إغلاق" className="p-1.5"><Icon name="close" /></button></div>
        <div className="overflow-auto thin p-4 space-y-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <section><h3 className="text-xs font-bold text-muted mb-2">المظهر</h3>
            <Seg value={s.theme} opts={[["auto", "تلقائي"], ["light", "فاتح"], ["dark", "داكن"]]} set={(v) => st.setSettings({ theme: v })} /></section>
          <section><h3 className="text-xs font-bold text-muted mb-2">حجم الخط ({s.fontSize}px)</h3>
            <input type="range" min={12} max={22} value={s.fontSize} onChange={(e) => st.setSettings({ fontSize: Number(e.target.value) })} className="w-full accent-[var(--accent)]" aria-label="حجم الخط" /></section>
          <section className="grid grid-cols-2 gap-4">
            <div><h3 className="text-xs font-bold text-muted mb-2">التفاف الأسطر</h3><Seg value={s.wrap ? "on" : "off"} opts={[["on", "شغّال"], ["off", "مقفول"]]} set={(v) => st.setSettings({ wrap: v === "on" })} /></div>
            <div><h3 className="text-xs font-bold text-muted mb-2">مسافة Tab</h3><Seg value={s.tab} opts={[[2, "2"], [4, "4"]]} set={(v) => st.setSettings({ tab: v as 2 | 4 })} /></div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-muted mb-2">مفتاح Gemini الخاص (اختياري)</h3>
            <p className="text-xs text-muted leading-relaxed mb-2">لو حد الموقع خلص، استخدم مفتاحك المجاني من aistudio.google.com/apikey. بيتحفظ في متصفحك بس، والطلب بيروح من متصفحك لجوجل مباشرة.</p>
            <div className="flex gap-2">
              <input className="field mono" dir="ltr" type="password" autoComplete="off" placeholder="API key" value={key} onChange={(e) => setKey(e.target.value)} aria-label="مفتاح Gemini" />
              <button className="btn btn-accent shrink-0" onClick={() => { st.setSettings({ userKey: key.trim() }); toast(key.trim() ? "اتحفظ المفتاح" : "اتمسح المفتاح"); }}>حفظ</button>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-muted mb-2">نسخة احتياطية</h3>
            <p className="text-xs text-muted leading-relaxed mb-2">ملفاتك محفوظة على جهازك بس. اعمل نسخة احتياطية من وقت للتاني (المفتاح الخاص مش بيتصدّر).</p>
            <div className="flex gap-2"><button className="btn" onClick={exportJson}><Icon name="download" size={15} />تصدير</button>
              <button className="btn" onClick={() => file.current?.click()}><Icon name="upload" size={15} />استيراد</button>
              <input ref={file} type="file" accept="application/json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} /></div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-muted mb-2">الخصوصية وطريقة التشغيل</h3>
            <ul className="text-xs text-muted leading-loose list-disc ms-5">
              <li>JavaScript وPython بيشتغلوا جوه متصفحك ومش بيتبعتوا لأي مكان.</li>
              <li>باقي اللغات بتتبعت للترجمة والتشغيل على مشغّل بعيد (مشغّل الموقع، أو Compiler Explorer، أو Wandbox). متبعتش كود سري.</li>
              <li>أدوات الذكاء الاصطناعي بتبعت الكود لـ Google Gemini، والخطة المجانية ممكن تستخدم المدخلات لتحسين منتجات جوجل.</li>
              <li>محاكي Arduino مبسّط للتجربة المنطقية بس، ومش بيمثّل الأجهزة ولا التوقيت الحقيقي.</li>
            </ul>
          </section>
          <p className="text-center text-xs text-muted">تطوير: مسلم إبراهيم · {Object.entries(LINKS).map(([k, v], i) => <span key={k}>{i ? " · " : ""}<a href={v} target="_blank" rel="noopener noreferrer" className="underline capitalize">{k}</a></span>)}</p>
        </div>
      </div>
    </div>
  );
}
