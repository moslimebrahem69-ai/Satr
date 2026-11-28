"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { uid } from "./utils";
import { langOf } from "./langs";

export type FileItem = { id: string; name: string; lang: string; content: string; stdin: string; updatedAt: number };
export type Settings = { theme: "auto" | "light" | "dark"; fontSize: number; wrap: boolean; tab: 2 | 4; userKey: string; loops: number };

const HELLO = `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "ادخل عدد: ";
    if (!(cin >> n)) n = 5;
    long long sum = 0;
    for (int i = 1; i <= n; i++) sum += i;
    cout << "مجموع الأعداد من 1 إلى " << n << " = " << sum << endl;
    return 0;
}
`;
const def: Settings = { theme: "auto", fontSize: 15, wrap: false, tab: 4, userKey: "", loops: 5 };
const first = (): FileItem => ({ id: uid(), name: "main.cpp", lang: "cpp", content: HELLO, stdin: "10", updatedAt: Date.now() });

type S = {
  files: FileItem[]; activeId: string; settings: Settings;
  addFile: (lang: string, content?: string, name?: string) => string;
  updateFile: (id: string, p: Partial<FileItem>) => void; removeFile: (id: string) => void; setActive: (id: string) => void;
  setSettings: (p: Partial<Settings>) => void; exportData: () => string; importData: (raw: string) => boolean;
};

let pending: [string, string] | null = null, timer: ReturnType<typeof setTimeout> | undefined;
const flush = () => { if (pending) { try { localStorage.setItem(pending[0], pending[1]); } catch {} pending = null; } };
if (typeof window !== "undefined") { window.addEventListener("pagehide", flush); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); }); }
const storage = createJSONStorage(() => ({
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => { pending = [k, v]; clearTimeout(timer); timer = setTimeout(flush, 400); },
  removeItem: (k: string) => localStorage.removeItem(k),
}));

const f0 = first();
export const useApp = create<S>()(
  persist(
    (set, get) => ({
      files: [f0], activeId: f0.id, settings: def,
      addFile: (lang, content, name) => {
        const l = langOf(lang), id = uid();
        const base = name || l.file, taken = new Set(get().files.map((f) => f.name));
        let nm = base, n = 2;
        while (taken.has(nm)) { const i = base.lastIndexOf("."); nm = i > 0 ? `${base.slice(0, i)}${n}${base.slice(i)}` : `${base}${n}`; n++; }
        set((s) => ({ files: [...s.files, { id, name: nm, lang, content: content ?? "", stdin: "", updatedAt: Date.now() }], activeId: id }));
        return id;
      },
      updateFile: (id, p) => set((s) => ({ files: s.files.map((f) => (f.id === id ? { ...f, ...p, updatedAt: Date.now() } : f)) })),
      removeFile: (id) => set((s) => {
        let files = s.files.filter((f) => f.id !== id);
        if (!files.length) files = [first()];
        return { files, activeId: files.some((f) => f.id === s.activeId) ? s.activeId : files[0].id };
      }),
      setActive: (id) => set({ activeId: id }),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      exportData: () => JSON.stringify({ app: "satr", v: 1, exportedAt: Date.now(), data: { files: get().files, settings: { ...get().settings, userKey: "" } } }),
      importData: (raw) => {
        try {
          const d = JSON.parse(raw);
          if (d?.app !== "satr" || !Array.isArray(d.data?.files) || !d.data.files.length) return false;
          set((s) => ({ files: d.data.files, activeId: d.data.files[0].id, settings: { ...s.settings, ...d.data.settings, userKey: s.settings.userKey } }));
          return true;
        } catch { return false; }
      },
    }),
    { name: "satr-v1", skipHydration: true, version: 1, storage }
  )
);
