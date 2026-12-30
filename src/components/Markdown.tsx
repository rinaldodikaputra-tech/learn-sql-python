import { Fragment, type ReactNode } from 'react';

/** Small, safe formatter for lesson text: paragraphs, "- " lists, blocks that start with a CODE line, **bold** and [[code]] (or `code`). */
export function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[\[.+?\]\](?!\])|`[^`]+`)/g).map((p, i) =>
    p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('[[') ? <code key={i}>{p.slice(2, -2)}</code> : p.startsWith('`') && p.length > 1 ? <code key={i}>{p.slice(1, -1)}</code> : <Fragment key={i}>{p}</Fragment>);
}
export function Markdown({ md }: { md: string }) {
  // Code that has empty lines in it ends with a line that says ENDCODE.
  const blocks = md.trim().split(/(?:^|\n)(CODE\n[\s\S]*?)\nENDCODE(?:\n|$)/).flatMap((p, i) => (i % 2 ? [p] : p.trim() ? p.trim().split(/\n\s*\n/) : []));
  return <div className="md">{blocks.map((b, i) => {
    const lines = b.split('\n').map((l) => l.trim());
    if (lines[0] === 'CODE') return <pre key={i} className="code">{b.trim().split('\n').slice(1).join('\n')}</pre>;
    if (lines.every((l) => /^- /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ''))}</li>)}</ol>;
    return <p key={i} className={/^\*\*[^*]+\*\*$/.test(b.trim()) ? 'lead-in' : undefined}>{inline(lines.join(' '))}</p>;
  })}</div>;
}
