import { useEffect, useRef } from 'react';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { drawSelection, EditorView, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { sql, SQLDialect } from '@codemirror/lang-sql';
import { python } from '@codemirror/lang-python';
import { tags as t } from '@lezer/highlight';
import type { Lang } from '../lessons.ts';

// Only words used in the lessons are coloured, so column names such as method or name are not.
const dialect = SQLDialect.define({
  keywords: 'select from where and or not in between like ilike is null as distinct order by asc desc limit offset group having case when then else end join inner left right full outer cross on using union all except intersect with over partition rows range preceding following unbounded current row qualify interval exists nulls first last cast filter window describe',
  types: 'int integer bigint double decimal varchar text boolean date timestamp timestamptz', builtin: '', doubleQuotedStrings: false,
});
const colours = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword], color: 'var(--syn-key)', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: 'var(--syn-str)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--syn-num)' },
  { tag: [t.comment, t.lineComment], color: 'var(--ink-3)', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.definition(t.variableName), t.standard(t.name)], color: 'var(--syn-fn)' },
]);
const look = EditorView.theme({
  '&': { fontSize: 'var(--code-size, 15px)', backgroundColor: 'var(--editor)', color: 'var(--ink)' },
  '.cm-content': { fontFamily: 'var(--mono)', padding: '12px 0', caretColor: 'var(--ink)' },
  '.cm-line': { padding: '0 14px 0 6px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--ink-3)', border: 'none', fontFamily: 'var(--mono)' },
  '.cm-activeLine': { backgroundColor: 'var(--line-hl)' },
  '.cm-cursor': { borderLeftColor: 'var(--ink)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: 'var(--select)' },
  '.cm-scroller': { lineHeight: '1.65', minHeight: 'var(--code-min, 132px)', maxHeight: '46vh' },
});

interface Props { value: string; lang: Lang; label: string; onChange: (v: string) => void; onRun?: () => void }
export function Editor({ value, lang, label, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const cb = useRef({ onChange, onRun });
  cb.current = { onChange, onRun };
  useEffect(() => {
    const name = new Compartment();
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({ doc: value, extensions: [
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { cb.current.onRun?.(); return true; } }])),
        lineNumbers(), history(), drawSelection(), highlightActiveLine(), bracketMatching(), indentUnit.of('    '),
        lang === 'sql' ? sql({ dialect }) : python(),
        syntaxHighlighting(colours), look, EditorView.lineWrapping,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        name.of(EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false' })),
        EditorView.updateListener.of((u) => { if (u.docChanged) cb.current.onChange(u.state.doc.toString()); }),
      ] }),
    });
    view.current = v;
    return () => v.destroy();
  }, [lang, label]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);
  return <div className="editor" ref={host} />;
}
