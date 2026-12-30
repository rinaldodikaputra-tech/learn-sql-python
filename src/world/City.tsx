// The window on floor 23. The tower opposite has 23 floors with two windows each: one window for each of the 46 cases.
import { useMemo } from 'react';

function random(seed: number) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Quiet layers of Jakarta, drawn once. Colours come from the tokens for the time of day. */
function skyline(): string {
  const r = random(7);
  const row = (base: number, min: number, max: number, fill: string, windows: boolean) => {
    let shapes = '', lights = '', x = -30;
    while (x < 930) {
      const w = 38 + r() * 64, h = min + r() * r() * (max - min), y = base - h;
      shapes += `M${x.toFixed(0)} 1000V${y.toFixed(0)}h${w.toFixed(0)}V1000Z`;
      if (windows) for (let j = y + 14; j < 985; j += 17) for (let i = x + 9; i < x + w - 9; i += 12) if (r() < .13) lights += `M${i.toFixed(0)} ${j.toFixed(0)}h5v6h-5Z`;
      x += w + (r() < .35 ? 16 : 0);
    }
    return `<path d="${shapes}" fill="var(--${fill})"/>${lights ? `<path class="lights" d="${lights}"/>` : ''}`;
  };
  return `<defs><linearGradient id="sky" x2="0" y2="1"><stop class="s1"/><stop class="s2" offset=".6"/><stop class="s3" offset="1"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop class="s3" stop-opacity="0"/><stop class="s3" offset="1" stop-opacity=".7"/></linearGradient></defs>
<path d="M0 0H900V1000H0Z" fill="url(#sky)"/>${row(860, 60, 330, 'far', false)}
<path d="M0 560H900V900H0Z" fill="url(#haze)"/>
<path d="M206 1000V520l10-60 7-52 7 52 10 60V1000Z M180 1000V800h86v200Z" fill="var(--mid)"/>${row(900, 50, 300, 'mid', true)}
<path d="M0 700H900V1000H0Z" fill="url(#haze)" opacity=".5"/>${row(950, 40, 190, 'near', true)}`;
}
const X = 560, TOP = 208, FLOOR = 31;
interface Props { done: number[]; next?: number; fresh?: number }
export function CityWindow({ done, next, fresh }: Props) {
  const html = useMemo(() => ({ __html: skyline() }), []);
  const closed = new Set(done);
  return <svg className="city" viewBox="0 0 900 1000" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`Jakarta from the window. In the tower opposite, ${done.length} of 46 windows are lit, one for each closed case.`}>
    <g dangerouslySetInnerHTML={html} />
    <path d={`M${X} 1000V${TOP - 34}l24-26h152l24 26V1000Z`} className="tower" /><path d={`M${X + 100} ${TOP - 60}v-64`} className="mast" />
    {Array.from({ length: 46 }, (_, i) => { const n = i + 1, y = TOP + (22 - Math.floor(i / 2)) * FLOOR;
      return <rect key={n} x={X + 18 + (i % 2) * 88} y={y} width="76" height="17" className={`pane ${closed.has(n) ? 'lit' : n === next ? 'next' : ''} ${n === fresh ? 'fresh' : ''}`} />; })}
    <path d="M0 948H900V1000H0Z" className="ground" />
  </svg>;
}
