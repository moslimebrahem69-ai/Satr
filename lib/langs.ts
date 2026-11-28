import type { Extension } from "@codemirror/state";

export type RunKind = "local-js" | "local-py" | "html" | "json" | "remote" | "none";
export type LangDef = {
  id: string; label: string; ext: string; file: string; run: RunKind; std?: string;
  remote?: string; ce?: string; wb?: string; pi?: string; group: "systems" | "web" | "scripting" | "hdl" | "data";
  load: () => Promise<Extension>;
};

const legacy = async (mod: Promise<any>, key: string): Promise<Extension> => {
  const { StreamLanguage } = await import("@codemirror/language");
  return StreamLanguage.define((await mod)[key]);
};

export const LANGS: LangDef[] = [
  { id: "cpp", label: "C++", ext: "cpp", file: "main.cpp", run: "remote", remote: "cpp", std: "-std=c++17", ce: "c++", wb: "C++", pi: "c++", group: "systems", load: () => import("@codemirror/lang-cpp").then((m) => m.cpp()) },
  { id: "c", label: "C", ext: "c", file: "main.c", run: "remote", remote: "c", std: "-std=c11", ce: "c", wb: "C", pi: "c", group: "systems", load: () => import("@codemirror/lang-cpp").then((m) => m.cpp()) },
  { id: "arduino", label: "Arduino (محاكي)", ext: "ino", file: "sketch.ino", run: "remote", remote: "cpp", std: "-std=c++17", ce: "c++", wb: "C++", pi: "c++", group: "systems", load: () => import("@codemirror/lang-cpp").then((m) => m.cpp()) },
  { id: "python", label: "Python", ext: "py", file: "main.py", run: "local-py", remote: "python", ce: "python", wb: "Python", pi: "python", group: "scripting", load: () => import("@codemirror/lang-python").then((m) => m.python()) },
  { id: "javascript", label: "JavaScript", ext: "js", file: "main.js", run: "local-js", group: "web", load: () => import("@codemirror/lang-javascript").then((m) => m.javascript()) },
  { id: "typescript", label: "TypeScript", ext: "ts", file: "main.ts", run: "remote", remote: "typescript", wb: "TypeScript", pi: "typescript", group: "web", load: () => import("@codemirror/lang-javascript").then((m) => m.javascript({ typescript: true })) },
  { id: "java", label: "Java", ext: "java", file: "Main.java", run: "remote", remote: "java", ce: "java", wb: "Java", pi: "java", group: "systems", load: () => import("@codemirror/lang-java").then((m) => m.java()) },
  { id: "csharp", label: "C#", ext: "cs", file: "Program.cs", run: "remote", remote: "csharp", ce: "csharp", wb: "C#", pi: "csharp", group: "systems", load: () => legacy(import("@codemirror/legacy-modes/mode/clike"), "csharp") },
  { id: "rust", label: "Rust", ext: "rs", file: "main.rs", run: "remote", remote: "rust", ce: "rust", wb: "Rust", pi: "rust", group: "systems", load: () => import("@codemirror/lang-rust").then((m) => m.rust()) },
  { id: "go", label: "Go", ext: "go", file: "main.go", run: "remote", remote: "go", ce: "go", wb: "Go", pi: "go", group: "systems", load: () => import("@codemirror/lang-go").then((m) => m.go()) },
  { id: "kotlin", label: "Kotlin", ext: "kt", file: "Main.kt", run: "remote", remote: "kotlin", wb: "Kotlin", pi: "kotlin", group: "systems", load: () => legacy(import("@codemirror/legacy-modes/mode/clike"), "kotlin") },
  { id: "swift", label: "Swift", ext: "swift", file: "main.swift", run: "remote", remote: "swift", wb: "Swift", pi: "swift", group: "systems", load: () => legacy(import("@codemirror/legacy-modes/mode/swift"), "swift") },
  { id: "php", label: "PHP", ext: "php", file: "main.php", run: "remote", remote: "php", wb: "PHP", pi: "php", group: "web", load: () => import("@codemirror/lang-php").then((m) => m.php()) },
  { id: "ruby", label: "Ruby", ext: "rb", file: "main.rb", run: "remote", remote: "ruby", wb: "Ruby", pi: "ruby", group: "scripting", load: () => legacy(import("@codemirror/legacy-modes/mode/ruby"), "ruby") },
  { id: "lua", label: "Lua", ext: "lua", file: "main.lua", run: "remote", remote: "lua", wb: "Lua", pi: "lua", group: "scripting", load: () => legacy(import("@codemirror/legacy-modes/mode/lua"), "lua") },
  { id: "perl", label: "Perl", ext: "pl", file: "main.pl", run: "remote", remote: "perl", wb: "Perl", pi: "perl", group: "scripting", load: () => legacy(import("@codemirror/legacy-modes/mode/perl"), "perl") },
  { id: "bash", label: "Bash", ext: "sh", file: "main.sh", run: "remote", remote: "bash", wb: "Bash script", pi: "bash", group: "scripting", load: () => legacy(import("@codemirror/legacy-modes/mode/shell"), "shell") },
  { id: "r", label: "R", ext: "r", file: "main.r", run: "remote", remote: "r", wb: "R", pi: "r", group: "data", load: () => legacy(import("@codemirror/legacy-modes/mode/r"), "r") },
  { id: "haskell", label: "Haskell", ext: "hs", file: "main.hs", run: "remote", remote: "haskell", ce: "haskell", wb: "Haskell", pi: "haskell", group: "scripting", load: () => legacy(import("@codemirror/legacy-modes/mode/haskell"), "haskell") },
  { id: "pascal", label: "Pascal", ext: "pas", file: "main.pas", run: "remote", remote: "pascal", ce: "pascal", wb: "Pascal", pi: "pascal", group: "systems", load: () => legacy(import("@codemirror/legacy-modes/mode/pascal"), "pascal") },
  { id: "fortran", label: "Fortran", ext: "f90", file: "main.f90", run: "remote", remote: "fortran", ce: "fortran", wb: "Fortran", pi: "fortran", group: "systems", load: () => legacy(import("@codemirror/legacy-modes/mode/fortran"), "fortran") },
  { id: "html", label: "HTML", ext: "html", file: "index.html", run: "html", group: "web", load: () => import("@codemirror/lang-html").then((m) => m.html()) },
  { id: "css", label: "CSS", ext: "css", file: "style.css", run: "none", group: "web", load: () => import("@codemirror/lang-css").then((m) => m.css()) },
  { id: "json", label: "JSON", ext: "json", file: "data.json", run: "json", group: "data", load: () => import("@codemirror/lang-json").then((m) => m.json()) },
  { id: "sql", label: "SQL", ext: "sql", file: "query.sql", run: "none", group: "data", load: () => import("@codemirror/lang-sql").then((m) => m.sql()) },
  { id: "markdown", label: "Markdown", ext: "md", file: "notes.md", run: "none", group: "data", load: () => import("@codemirror/lang-markdown").then((m) => m.markdown()) },
  { id: "xml", label: "XML", ext: "xml", file: "data.xml", run: "none", group: "data", load: () => import("@codemirror/lang-xml").then((m) => m.xml()) },
  { id: "yaml", label: "YAML", ext: "yml", file: "config.yml", run: "none", group: "data", load: () => import("@codemirror/lang-yaml").then((m) => m.yaml()) },
  { id: "octave", label: "MATLAB / Octave", ext: "m", file: "script.m", run: "none", group: "data", load: () => legacy(import("@codemirror/legacy-modes/mode/octave"), "octave") },
  { id: "verilog", label: "Verilog", ext: "v", file: "design.v", run: "none", group: "hdl", load: () => legacy(import("@codemirror/legacy-modes/mode/verilog"), "verilog") },
  { id: "vhdl", label: "VHDL", ext: "vhd", file: "design.vhd", run: "none", group: "hdl", load: () => legacy(import("@codemirror/legacy-modes/mode/vhdl"), "vhdl") },
];

export const langOf = (id: string) => LANGS.find((l) => l.id === id) ?? LANGS[0];
export const langByFilename = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase();
  return LANGS.find((l) => l.ext === ext)?.id;
};
export const GROUPS: Record<string, string> = { systems: "أنظمة وتطبيقات", scripting: "سكريبتات", web: "ويب", data: "بيانات وإعدادات", hdl: "تصميم رقمي" };
