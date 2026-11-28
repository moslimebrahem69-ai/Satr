import { SHIM_LINES } from "./arduino";

export type Diag = { line: number; severity: "error" | "warning"; message: string };

export function parseDiagnostics(lang: string, text: string, totalLines: number): Diag[] {
  const out: Diag[] = [];
  const off = lang === "arduino" ? SHIM_LINES : 0;
  const push = (line: number, severity: Diag["severity"], message: string) => {
    const l = line - off;
    if (l >= 1 && l <= totalLines && !out.some((d) => d.line === l && d.message === message)) out.push({ line: l, severity, message: message.trim().slice(0, 300) });
  };
  let m: RegExpExecArray | null;
  const gcc = /^(?:[^\s:()]+):(\d+):(?:\d+:)?\s*(fatal error|error|warning)\s*:?\s*(.*)$/gm;
  while ((m = gcc.exec(text))) push(+m[1], m[2] === "warning" ? "warning" : "error", m[3]);
  const java = /^[^\s:]+\.java:(\d+):\s*(error|warning):\s*(.*)$/gm;
  while ((m = java.exec(text))) push(+m[1], m[2] === "warning" ? "warning" : "error", m[3]);
  const cs = /\((\d+),\d+\):\s*(error|warning)\s+\w+:\s*(.*)$/gm;
  while ((m = cs.exec(text))) push(+m[1], m[2] === "warning" ? "warning" : "error", m[3]);
  const rust = /(error(?:\[\w+\])?|warning):\s*(.*)\n\s*-->\s*[^\s:]+:(\d+):\d+/g;
  while ((m = rust.exec(text))) push(+m[3], m[1].startsWith("warning") ? "warning" : "error", m[2]);
  if (/Traceback \(most recent call last\)/.test(text) || /File "[^"]*", line \d+/.test(text)) {
    const files = [...text.matchAll(/File "[^"]*", line (\d+)/g)];
    const last = text.trim().split("\n").filter(Boolean).pop() || "Python error";
    if (files.length) push(+files[files.length - 1][1], "error", last);
  }
  return out.sort((a, b) => a.line - b.line).slice(0, 30);
}
