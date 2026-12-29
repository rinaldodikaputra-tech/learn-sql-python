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
  return <main className="page wide">
    <h1>Notes</h1>
    <div className="row"><input className="search" type="search" placeholder="Search notes and cheat sheet" aria-label="Search notes and cheat sheet" value={q} onChange={(e) => setQ(e.target.value)} />
      <button className="btn" onClick={() => setEditing({ id: crypto.randomUUID?.() ?? String(Date.now()), session: null, title: '', text: '', updatedAt: '' })}>New note</button></div>
    {editing && <form className="note-edit" onSubmit={(e) => { e.preventDefault(); saveNote({ ...editing, title: editing.title.trim() || 'Untitled note' }); setEditing(null); }}>
      <label htmlFor="nt">Title</label><input id="nt" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
      <label htmlFor="nx">Note</label><textarea id="nx" rows={6} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />
      <div className="row"><button className="btn primary">Save note</button><button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button></div></form>}
    <div className="split notes">
      <section><h2>My notes</h2>
        {notes.length === 0 && <p className="quiet">{q ? 'No notes match.' : 'What you write at the end of each session is saved here.'}</p>}
        {notes.map((n) => <article className="card" key={n.id}><h3>{n.title}</h3><Markdown md={n.text} />
          <div className="row"><button className="btn quiet-btn" onClick={() => setEditing(n)}>Edit</button>
            {removing === n.id ? <><button className="btn" onClick={() => { update((x) => ({ notes: x.notes.filter((y) => y.id !== n.id) })); setRemoving(null); }}>Delete for good</button><button className="btn quiet-btn" onClick={() => setRemoving(null)}>Keep</button></>
              : <button className="btn quiet-btn" onClick={() => setRemoving(n.id)}>Delete</button>}</div></article>)}
      </section>
      <section><h2>Cheat sheet</h2>
        {cheats.length === 0 && <p className="quiet">{q ? 'Nothing in the cheat sheet matches.' : 'Each session you open adds its key patterns here.'}</p>}
        {cheats.map((c, i) => <article className="card" key={i}><h3>{c.title} <span className="quiet small">session {c.session}</span></h3><pre className="code">{c.code}</pre><Markdown md={c.note} /></article>)}
      </section>
    </div>
  </main>;
}
