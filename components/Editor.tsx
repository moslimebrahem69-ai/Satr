"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars, keymap, lineNumbers } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab, redo, toggleComment, undo } from "@codemirror/commands";
import { HighlightStyle, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { autocompletion, closeBrackets, closeBracketsKeymap, completeAnyWord, completionKeymap } from "@codemirror/autocomplete";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { lintGutter, setDiagnostics } from "@codemirror/lint";
import { tags as t } from "@lezer/highlight";
import { langOf } from "@/lib/langs";
import type { Diag } from "@/lib/diag";

export type EditorHandle = {
  insert: (text: string, back?: number) => void; undo: () => void; redo: () => void; goto: (line: number) => void;
  setDiag: (d: Diag[]) => void; replaceAll: (text: string) => void; focus: () => void;
};
type Props = { lang: string; value: string; onChange: (v: string) => void; onRun: () => void; fontSize: number; wrap: boolean; tab: number };

const theme = EditorView.theme({
  "&": { backgroundColor: "var(--ed-bg)", color: "var(--text)", height: "100%" },
  ".cm-scroller": { fontFamily: "var(--font-mono), ui-monospace, monospace", lineHeight: "1.7", overflow: "auto" },
  ".cm-content": { caretColor: "var(--accent)", padding: "10px 0 40vh" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  ".cm-gutters": { backgroundColor: "var(--ed-bg)", color: "var(--ed-gutter)", border: "none" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 14px" },
  ".cm-activeLine": { backgroundColor: "var(--ed-line)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--text)" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "var(--ed-sel) !important" },
  ".cm-selectionMatch": { backgroundColor: "var(--ed-line)" },
  ".cm-matchingBracket, .cm-nonmatchingBracket": { backgroundColor: "var(--ed-sel)", outline: "none" },
  ".cm-tooltip": { backgroundColor: "var(--panel)", color: "var(--text)", border: "1px solid var(--line)", borderRadius: "8px" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--accent)", color: "var(--accent-fg)" },
  ".cm-lintRange-error": { backgroundImage: "none", textDecoration: "underline wavy var(--err)", textUnderlineOffset: "3px" },
  ".cm-lintRange-warning": { backgroundImage: "none", textDecoration: "underline wavy var(--warn)", textUnderlineOffset: "3px" },
  ".cm-gutter-lint": { width: "1em" },
});

const hl = syntaxHighlighting(HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.modifier], color: "var(--syn-kw)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--syn-str)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--syn-num)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--syn-com)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], color: "var(--syn-fn)" },
  { tag: [t.typeName, t.className, t.namespace, t.definition(t.typeName)], color: "var(--syn-type)" },
  { tag: [t.operator, t.punctuation, t.bracket, t.separator], color: "var(--syn-op)" },
  { tag: [t.propertyName, t.attributeName, t.tagName], color: "var(--syn-prop)" },
  { tag: t.heading, color: "var(--syn-fn)", fontWeight: "700" },
  { tag: t.invalid, color: "var(--err)" },
]));

const Editor = forwardRef<EditorHandle, Props>(function Editor({ lang, value, onChange, onRun, fontSize, wrap, tab }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  const comps = useRef({ lang: new Compartment(), size: new Compartment(), wrap: new Compartment(), tab: new Compartment() });
  const hasDiag = useRef(false);

  useImperativeHandle(ref, () => ({
    insert: (text, back = 0) => {
      const v = view.current; if (!v) return;
      const { from, to } = v.state.selection.main, pos = from + text.length - back;
      v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: pos }, userEvent: "input" }); v.focus();
    },
    undo: () => { const v = view.current; if (v) { undo(v); v.focus(); } },
    redo: () => { const v = view.current; if (v) { redo(v); v.focus(); } },
    goto: (line) => {
      const v = view.current; if (!v) return;
      const l = v.state.doc.line(Math.min(Math.max(1, line), v.state.doc.lines));
      v.dispatch({ selection: { anchor: l.from }, effects: EditorView.scrollIntoView(l.from, { y: "center" }) }); v.focus();
    },
    setDiag: (d) => {
      const v = view.current; if (!v) return;
      hasDiag.current = d.length > 0;
      v.dispatch(setDiagnostics(v.state, d.filter((x) => x.line <= v.state.doc.lines).map((x) => { const l = v.state.doc.line(x.line); return { from: l.from, to: l.to, severity: x.severity, message: x.message }; })));
    },
    replaceAll: (text) => { const v = view.current; if (v) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: text }, userEvent: "input" }); },
    focus: () => view.current?.focus(),
  }));

  useEffect(() => {
    if (!host.current) return;
    const c = comps.current;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { cb.current.onRun(); return true; } }, { key: "Mod-s", run: () => true, preventDefault: true }])),
          lineNumbers(), highlightActiveLineGutter(), highlightSpecialChars(), history(), drawSelection(), indentOnInput(), bracketMatching(), closeBrackets(),
          highlightActiveLine(), highlightSelectionMatches(), lintGutter(),
          autocompletion(), EditorState.languageData.of(() => [{ autocomplete: completeAnyWord }]),
          keymap.of([{ key: "Mod-/", run: toggleComment }, ...closeBracketsKeymap, ...defaultKeymap, ...searchKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
          theme, hl,
          EditorView.contentAttributes.of({ autocapitalize: "off", autocorrect: "off", spellcheck: "false", autocomplete: "off" }),
          c.lang.of([]), c.size.of([]), c.wrap.of([]), c.tab.of([]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) {
              cb.current.onChange(u.state.doc.toString());
              if (hasDiag.current) { hasDiag.current = false; setTimeout(() => view.current?.dispatch(setDiagnostics(view.current.state, [])), 0); }
            }
          }),
        ],
      }),
    });
    view.current = v;
    return () => { v.destroy(); view.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let alive = true;
    langOf(lang).load().then((ext) => { if (alive) view.current?.dispatch({ effects: comps.current.lang.reconfigure(ext) }); }).catch(() => {});
    return () => { alive = false; };
  }, [lang]);
  useEffect(() => { view.current?.dispatch({ effects: comps.current.size.reconfigure(EditorView.theme({ ".cm-content, .cm-gutters": { fontSize: `${fontSize}px` } })) }); }, [fontSize]);
  useEffect(() => { view.current?.dispatch({ effects: comps.current.wrap.reconfigure(wrap ? EditorView.lineWrapping : []) }); }, [wrap]);
  useEffect(() => { view.current?.dispatch({ effects: comps.current.tab.reconfigure([indentUnit.of(" ".repeat(tab)), EditorState.tabSize.of(tab)]) }); }, [tab]);

  return <div ref={host} dir="ltr" className="h-full min-h-0" />;
});

export default Editor;
