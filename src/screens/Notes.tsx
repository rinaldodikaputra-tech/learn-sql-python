import { useState } from 'react';
import { Markdown } from '../components/Markdown.tsx';
import { lessons } from '../lessons.ts';
import { saveNote, update, useProgress, type Note } from '../store.ts';

export function NotesScreen() {
  const s = useProgress();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Note | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const has = (...t: string[]) => t.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const notes = s.notes.filter((n) => has(n.title, n.text));
  // The cheat sheet grows with each session you open.
  const cheats = [...lessons.values()].filter((l) => s.sessions[l.id]).flatMap((l) => l.cheats.map((c) => ({ ...c, session: l.id }))).filter((c) => has(c.title, c.code, c.note));
  return <main className="world"><div className="sheet">
    <div className="notes-head"><h1>Notes</h1><input className="search" type="search" placeholder="Search notes and cheat sheet" aria-label="Search notes and cheat sheet" value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="btn" onClick={() => setEditing({ id: crypto.randomUUID?.() ?? String(Date.now()), session: null, title: '', text: '', updatedAt: '' })}>New note</button></div>
    {editing && <form className="note-edit" onSubmit={(e) => { e.preventDefault(); saveNote({ ...editing, title: editing.title.trim() || 'Untitled note' }); setEditing(null); }}>
      <label htmlFor="nt">Title</label><input id="nt" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
      <label htmlFor="nx">Note</label><textarea id="nx" rows={6} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
      <div className="row"><button className="btn primary">Save note</button><button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button></div></form>}
    <div className="columns even">
      <section><h2>My notes</h2>
        {notes.length === 0 && <p className="quiet">{q ? 'No notes match.' : 'What you write to your colleagues at the end of each case is saved here.'}</p>}
        {notes.map((n) => <article className="entry" key={n.id}><h3>{n.title}</h3><Markdown md={n.text} />
          <div className="row"><button className="link" onClick={() => { setEditing(n); scrollTo(0, 0); }}>Edit</button>
            {removing === n.id ? <><button className="link" onClick={() => { update((x) => ({ notes: x.notes.filter((y) => y.id !== n.id) })); setRemoving(null); }}>Delete for good</button><button className="link" onClick={() => setRemoving(null)}>Keep</button></>
              : <button className="link" onClick={() => setRemoving(n.id)}>Delete</button>}</div></article>)}
      </section>
      <section><h2>Cheat sheet</h2>
        {cheats.length === 0 && <p className="quiet">{q ? 'Nothing in the cheat sheet matches.' : 'Each case you open adds its key patterns here.'}</p>}
        {cheats.map((c, i) => <article className="entry" key={i}><h3>{c.title} {c.session !== cheats[i - 1]?.session && <span className="quiet small">from case {c.session}</span>}</h3><pre className="code">{c.code}</pre><Markdown md={c.note} /></article>)}
      </section>
    </div>
  </div></main>;
}
