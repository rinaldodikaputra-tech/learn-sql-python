// Jakarta, drawn once in code. Its colours come from the tokens for the time of day.
import { useId, useMemo } from 'react';

function random(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Each digit is 5 rows of 3 windows, written as numbers from 0 to 7.
const ROWS: Record<string, number[]> = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7] };

function build(sign: string): string {
  const r = random(23);
  const lit = (x: number, y: number, w: number, h: number, dx: number, dy: number, ww: number, wh: number) => {
    let bright = '', soft = '';
    for (let j = y; j < y + h - wh; j += dy) for (let i = x; i < x + w - ww; i += dx) { const v = r(); if (v < .52) { const p = `M${i.toFixed(1)} ${j.toFixed(0)}h${ww}v${wh}h-${ww}Z`; if (v < .2) bright += p; else soft += p; } }
    return `<path class="lit" d="${bright}"/><path class="lit soft" d="${soft}"/>`;
  };
  const row = (base: number, min: number, max: number, fill: string, from: number, to: number, windows: boolean) => {
    let s = '', x = from;
    while (x < to) {
      const w = 34 + r() * 62, h = min + r() * (max - min), y = base - h;
      s += `<path d="M${x.toFixed(0)} ${base}V${y.toFixed(0)}h${w.toFixed(0)}V${base}Z" fill="var(--${fill})"/>`;
      if (windows) s += lit(x + 5, Math.round(y) + 8, w - 6, Math.min(h, 200), 9, 12, 4, 5);
      if (r() < .3) s += `<path d="M${(x + w / 2).toFixed(0)} ${y.toFixed(0)}v-${(14 + r() * 26).toFixed(0)}" stroke="var(--${fill})" stroke-width="2.5"/>`;
      x += w + (r() < .3 ? 14 : 2);
    }
    return s;
  };
  // The case is written in the lit windows of the tower opposite.
  const words = [...sign].slice(0, 4).map((c, n) => (ROWS[c] ?? []).map((bits, j) => [4, 2, 1].map((b, i) => `<rect x="${120 + i * 17}" y="${196 + n * 62 + j * 11}" width="13" height="8" fill="var(${bits & b ? '--amber' : '--glass'})"/>`).join('')).join('')).join('');
  return `<defs><linearGradient id="ID-sky" x2="0" y2="1"><stop class="s1"/><stop class="s2" offset=".62"/><stop class="s3" offset="1"/></linearGradient>
<radialGradient id="ID-glow"><stop class="sun" stop-opacity=".9"/><stop class="sun" offset=".18" stop-opacity=".45"/><stop class="sun" offset="1" stop-opacity="0"/></radialGradient>
<linearGradient id="ID-haze" x2="0" y2="1"><stop class="s3" stop-opacity="0"/><stop class="s3" offset="1" stop-opacity=".85"/></linearGradient></defs>
<path d="M-400-500H2000V1H-400Z" class="top"/><path d="M-400 0H2000V640H-400Z" fill="url(#ID-sky)"/>
<g class="sunpos"><circle cx="455" cy="395" r="300" fill="url(#ID-glow)"/><circle cx="455" cy="395" r="38" fill="var(--sun)"/></g>
<g fill="var(--s3)" opacity=".5"><path d="M80 210q60-26 130-10 60-30 130 4 70-6 90 16-180 10-350-10Z"/><path d="M860 130q50-22 110-8 60-24 110 6 50 0 70 14-150 8-290-12Z"/><path d="M1290 250q50-20 100-6 60-20 130 10-110 12-230-4Z"/></g>
${row(560, 70, 190, 'far', -60, 1700, false)}<path d="M-400 300H2000V570H-400Z" fill="url(#ID-haze)" opacity=".7"/>
<g fill="var(--mid)"><path d="M318 560V330l14-46 9-30 9 30 14 46V560Z"/><path d="M296 560v-30h90v30Z"/><path d="M322 330h38l-4-12h-30Z" fill="var(--near)"/></g><path d="M341 255q-13-9-7-24 5 5 8-12 9 12 9 22 1 9-10 14Z" fill="var(--flame)"/>
<g transform="translate(-190 0)"><path d="M1030 560V236q0-10 14-24l34-50 6-34 6 34 34 50q14 14 14 24V560Z" fill="var(--mid)"/><path d="M1064 212h40l-20-42Z" fill="var(--far)"/>${lit(1040, 246, 92, 300, 11, 15, 5, 7)}</g>
<path d="M1290 560V210l20-20h64l20 20V560Z" fill="var(--mid)"/>${lit(1300, 222, 88, 320, 12, 16, 6, 7)}
${row(566, 60, 170, 'mid', 380, 1040, true)}${row(566, 50, 150, 'mid', 1180, 1700, true)}
<path d="M-400 420H2000V580H-400Z" fill="url(#ID-haze)" opacity=".45"/>
<path d="M92 600V150l18-22h86l18 22V600Z" fill="var(--near)"/><path d="M196 128l18 22V600h-18Z" fill="var(--glass)"/><path d="M152 128V84" stroke="var(--near)" stroke-width="4"/><circle cx="152" cy="82" r="4" fill="var(--flame)"/>${words}${lit(104, 458, 92, 110, 11, 14, 6, 7)}
${row(600, 40, 120, 'near', 214, 1700, true)}${row(600, 60, 160, 'near', -120, 90, true)}
<path d="M-400 600H2000V900H-400Z" fill="var(--near)"/><path d="M-400 548H2000" stroke="var(--glass)" stroke-width="13"/>${Array.from({ length: 18 }, (_, i) => `<path d="M${-40 + i * 108} 548h12v72h-12Z" fill="var(--glass)"/>`).join('')}`;
}
/** "view" chooses which part of the city is seen. "sign" is up to 4 digits for the tower. */
export function City({ view = '0 0 1600 620', align = 'xMidYMax', sign = '', train = false }: { view?: string; align?: string; sign?: string; train?: boolean }) {
  const id = useId().replace(/\W/g, '');
  const html = useMemo(() => ({ __html: build(sign.replace(/\D/g, '')).replaceAll('ID-', id) }), [sign, id]);
  return <>
    <svg className="city" viewBox={view} preserveAspectRatio={`${align} slice`} aria-hidden="true" dangerouslySetInnerHTML={html} />
    {train && <svg className="city train" viewBox={view} preserveAspectRatio={`${align} slice`} aria-hidden="true"><g><path d="M-300 528q0-4 4-4h268q9 0 12 10v9h-284Z" fill="#e9efe9" /><path d="M-300 538h284" stroke="#1d6fa5" strokeWidth="4" /><path d="M-292 531h258" stroke="#24424c" strokeWidth="5" strokeDasharray="13 6" /></g></svg>}
  </>;
}
