// The five colleagues. Each has a face, a job and a way of writing.
export type Mood = 'calm' | 'worried' | 'happy';
interface Look { skin: string; shade: string; hair: string; wall: string; back?: string; front: string; body: string; extra?: string; brow?: string }
export interface Person { role: string; about: string; hello: string; thanks: string; look: Look }

const LOOKS: Record<string, Look> = {
  Maya: { skin: '#cf8a5e', shade: '#b26f47', hair: '#23150f', wall: '#e58a4e',
    back: '<path d="M100 20c-36 0-50 27-48 62 1 26-6 38 3 53 18 9 72 9 90 0 9-15 2-27 3-53 2-35-12-62-48-62Z" fill="#23150f"/>',
    front: '<path d="M68 92C58 50 78 33 102 33c26 0 38 20 31 59-3-15-10-24-25-31-11 11-30 12-40 31Z" fill="#23150f"/><path d="M82 42q12-8 28-3" stroke="#6a4632" stroke-width="3" fill="none" stroke-linecap="round"/>',
    body: '<path d="M8 240c2-46 28-68 72-76l20 20 20-20c44 8 70 30 72 76Z" fill="#12616a"/><path d="M80 164l20 62 20-62-8-6H88Z" fill="#f4e6c6"/><path d="M80 162l-14 12 34 66 34-66-14-12-20 52Z" fill="#0d4a52"/><path d="M34 214l9-9 9 9-9 9ZM52 232l9-9 9 9-9 9ZM148 214l9-9 9 9-9 9ZM130 232l9-9 9 9-9 9Z" fill="none" stroke="#8fd3c8" stroke-width="2"/>',
    extra: '<g fill="none" stroke="#ffcf5b" stroke-width="3.400"><circle cx="66" cy="110" r="8"/><circle cx="134" cy="110" r="8"/></g>' },
  Bayu: { skin: '#a8693f', shade: '#8d5430', hair: '#33363d', wall: '#3f6f8f', brow: '4',
    front: '<path d="M68 86c-8-34 8-52 33-52s40 18 31 52c-2-10-3-17-7-24-15 3-34 3-50 0-4 7-5 14-7 24Z" fill="#33363d"/><path d="M69 84l1-18 6-4-2 20ZM131 84l-1-18-6-4 2 20Z" fill="#a9adb3"/>',
    body: '<path d="M6 240c2-46 30-70 74-76l20 16 20-16c44 6 72 30 74 76Z" fill="#7a3b1e"/><g fill="none" stroke="#e8b465" stroke-width="2.200"><path d="M30 236q14-26 28 0M58 206q14-26 28 0M114 206q14-26 28 0M142 236q14-26 28 0M86 238q14-26 28 0M36 200q10-18 20-4M144 196q10-14 20 4"/></g><path d="M80 162l20 34 20-34-7-6H87Z" fill="#f2ead8"/><path d="M80 160l-10 14 22 20 8 2ZM120 160l10 14-22 20-8 2Z" fill="#5f2c15"/>',
    extra: '<g fill="none" stroke="#1d2126" stroke-width="2.600"><path d="M75 82h22v10q-11 9-22 0ZM103 82h22v10q-11 9-22 0ZM97 85h6"/></g><path d="M84 110q16-10 32 0-6 5-16 1-10 4-16-1Z" fill="#33363d"/>' },
  Sari: { skin: '#d79a6d', shade: '#bb7d52', hair: '#7c2f4a', wall: '#d9b24a',
    back: '<path d="M100 16c-40 0-54 30-50 68 2 32-14 62-22 82 36 26 108 26 144 0-8-20-24-50-22-82 4-38-10-68-50-68Z" fill="#a8456a"/>',
    front: '<path d="M100 16c-40 0-54 30-50 68 2 30 18 52 50 56 32-4 48-26 50-56 4-38-10-68-50-68Zm0 28c19 0 29 14 29 38 0 26-12 47-29 47S71 108 71 82c0-24 10-38 29-38Z" fill="#a8456a" fill-rule="evenodd"/><path d="M71 78c0-22 11-34 29-34s29 12 29 34c-6-16-16-24-29-24s-23 8-29 24Z" fill="#7c2f4a"/><path d="M58 108q14 30 44 34 24 8 46 24M50 130q20 24 52 28" stroke="#8a3355" stroke-width="3" fill="none"/>',
    body: '<path d="M8 240c2-42 30-62 72-70h40c42 8 70 28 72 70Z" fill="#2b3f5c"/><path d="M52 150c10 26 84 26 100 4 8 12 14 26 16 40-40 24-104 20-136 0 4-16 10-30 20-44Z" fill="#a8456a"/>' },
  Dewi: { skin: '#e0a578', shade: '#c5875a', hair: '#4a2a1c', wall: '#5a9a86',
    back: '<path d="M128 30q34-10 40 24 4 30-8 58-12-4-14-26-6-24-24-34Z" fill="#4a2a1c"/><path d="M124 34l10 14" stroke="#ff6a3d" stroke-width="7" stroke-linecap="round"/>',
    front: '<path d="M67 90C58 48 76 30 102 30c28 0 40 22 31 60-3-16-9-28-20-36-14 8-34 10-46 36Z" fill="#4a2a1c"/><path d="M80 44q14-10 34-6" stroke="#8a5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>',
    body: '<path d="M10 240c2-46 28-68 70-76l20 14 20-14c42 8 68 30 70 76Z" fill="#f0b429"/><path d="M82 162q18 24 36 0l-6-5H88Z" fill="#fff6e0"/><path d="M78 164l22 76 22-76" fill="none" stroke="#223" stroke-width="3"/><rect x="88" y="212" width="24" height="30" rx="2" fill="#fff"/><path d="M93 222h14M93 229h9" stroke="#223" stroke-width="2"/>',
    extra: '<g fill="#b5714a"><circle cx="82" cy="99" r="1.300"/><circle cx="87" cy="102" r="1.300"/><circle cx="80" cy="104" r="1.300"/><circle cx="116" cy="102" r="1.300"/><circle cx="121" cy="99" r="1.300"/><circle cx="120" cy="105" r="1.300"/></g>' },
  Tito: { skin: '#b97849', shade: '#9c6038', hair: '#17161c', wall: '#2f7f86',
    front: '<path d="M68 88c-10-36 4-60 36-58 30 0 38 22 28 58-1-10-3-16-6-22-8-2-10-8-12-12-8 8-26 10-38 8-4 8-6 16-8 26Z" fill="#17161c"/><path d="M76 38q4-16 18-12 8-14 22-4 14 0 12 16Z" fill="#17161c"/>',
    body: '<path d="M8 240c2-46 28-68 72-74l20 12 20-12c44 6 70 28 72 74Z" fill="#d1492e"/><path d="M78 164q22 30 44 0l10 12q-32 34-64 0Z" fill="#a93520"/><path d="M90 192v28M110 192v28" stroke="#f4e6c6" stroke-width="3" stroke-linecap="round"/>',
    extra: '<g fill="none" stroke="#f0ead8" stroke-width="2.800"><circle cx="87" cy="89" r="10"/><circle cx="113" cy="89" r="10"/><path d="M97 88q3-3 6 0"/></g><path d="M62 158q-6 14 6 22M138 158q6 14-6 22" stroke="#17161c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M64 150q36 18 72 0" stroke="#2b2a33" stroke-width="5" fill="none"/>' },
};
const FACE: Record<Mood, string> = {
  calm: '<g class="brows"><path d="M80 77q7-4 14-1M106 76q7-3 14 1"/></g><g fill="#22120c"><ellipse cx="87" cy="89" rx="3" ry="3.800"/><ellipse cx="113" cy="89" rx="3" ry="3.800"/></g><path d="M91 113q9 5 18 0" class="mouth"/>',
  worried: '<g class="brows"><path d="M80 79q7-1 13-7M107 72q6 6 13 7"/></g><g fill="#22120c"><ellipse cx="87" cy="89" rx="3.200" ry="4.200"/><ellipse cx="113" cy="89" rx="3.200" ry="4.200"/></g><path d="M91 116q9-6 18 0" class="mouth"/>',
  happy: '<g class="brows"><path d="M80 74q7-5 14-2M106 72q7-3 14 2"/></g><path d="M82 90q5-6 10 0M108 90q5-6 10 0" class="mouth"/><path d="M87 109q13 6 26 0-3 14-13 14t-13-14Z" fill="#fff" stroke="#6d2a1c" stroke-width="2"/>',
};
export const PEOPLE: Record<string, Person> = {
  Maya: { role: 'Growth', about: 'Moves fast. Shares the number first and checks it later.', hello: 'I have a case for you. Get your coffee first.', thanks: 'Thank you! I will correct my slide before anyone copies the old number.', look: LOOKS.Maya },
  Bayu: { role: 'Compliance', about: 'Trusts nothing without a source.', hello: 'There is a new case on your desk. Please read it carefully.', thanks: 'Received. I can sign this off, because I can see how you got there.', look: LOOKS.Bayu },
  Sari: { role: 'Finance', about: 'Exact to the last rupiah.', hello: 'I found a number that does not add up. It is on your desk.', thanks: 'This matches my books now. Thank you.', look: LOOKS.Sari },
  Dewi: { role: 'Product', about: 'Always asks what users really did.', hello: 'I have a question about our users. Can you look into it?', thanks: 'So that is what people really do. This changes what we build next.', look: LOOKS.Dewi },
  Tito: { role: 'Data team', about: 'Explains things once, slowly, with a marker in hand.', hello: 'I left something on your desk. Shout if you get stuck.', thanks: 'Clean work. I would have done it the same way.', look: LOOKS.Tito },
};
export const personOf = (name: string): Person => PEOPLE[name] ?? PEOPLE.Tito;

/** A portrait. "plain" leaves out the coloured background. */
export function Portrait({ name, mood = 'calm', plain }: { name: string; mood?: Mood; plain?: boolean }) {
  const p = personOf(name).look;
  const html = `${plain ? '' : `<path d="M0 0H200V240H0Z" fill="${p.wall}"/><path d="M0 170 200 60V240H0Z" fill="#000" opacity=".12"/>`}${p.back ?? ''}
<path d="M85 116h30v38q-15 16-30 0Z" fill="${p.shade}"/>${p.body}
<ellipse cx="70" cy="92" rx="6" ry="9" fill="${p.skin}"/><ellipse cx="130" cy="92" rx="6" ry="9" fill="${p.shade}"/>
<path d="M71 82c0-24 12-38 29-38s29 14 29 38c0 27-12 47-29 47S71 109 71 82Z" fill="${p.skin}"/><path d="M106 45c14 3 23 15 23 37 0 27-12 47-29 47 14-12 18-56 6-84Z" fill="${p.shade}"/>
<path d="M99 92l-4 12 6 1" fill="none" stroke="#6d3a22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
<g style="--hair:${name === 'Sari' ? '#3a2018' : p.hair}">${FACE[mood]}</g>${p.front}${p.extra ?? ''}`;
  return <svg className="portrait" viewBox={plain ? '0 0 200 240' : '20 6 160 192'} role="img" aria-label={name} dangerouslySetInnerHTML={{ __html: html }} />;
}
/** A message from a colleague, with their face. */
export function Says({ from, mood, children }: { from: string; mood?: Mood; children: React.ReactNode }) {
  return <div className="says"><span className="face"><Portrait name={from} mood={mood} /></span><div><strong>{from}</strong><p>{children}</p></div></div>;
}
