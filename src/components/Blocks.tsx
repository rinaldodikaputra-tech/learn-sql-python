import type { Block } from '../lessons.ts';
import { Visual } from '../visuals/Visual.tsx';
import { WhatIf } from '../visuals/WhatIf.tsx';
import { inline, Markdown } from './Markdown.tsx';

/** One part of a lesson page. */
export function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case 'text': return <Markdown md={b.md} />;
    case 'terms': return <dl className="terms">{b.items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{inline(d)}</dd></div>)}</dl>;
    case 'example': return <section><h3>{b.title}</h3><pre className="code">{b.code}</pre><dl className="explain">{b.steps.map(([c, d], i) => <div key={i}><dt><code>{c}</code></dt><dd>{inline(d)}</dd></div>)}</dl></section>;
    case 'visual': return <Visual spec={b.spec} />;
    case 'whatif': return <WhatIf block={b} />;
    case 'bigquery': return <aside className="note bq"><h3>In BigQuery</h3><Markdown md={b.md} /></aside>;
    case 'work': return <aside className="note"><h3>Why this matters at work</h3><Markdown md={b.md} /></aside>;
  }
}

