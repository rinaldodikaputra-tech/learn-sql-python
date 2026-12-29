import { parseChoice } from '../checker/choice.ts';
import { inline } from './Markdown.tsx';

/** Options to tick. Shows round buttons when only one answer is right. */
export function Choice({ name, options, value, single, onChange }: { name: string; options: string[]; value: string; single: boolean; onChange: (v: string) => void }) {
  const picked = parseChoice(value);
  const toggle = (i: number) => onChange(single ? String(i) : (picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i]).sort((a, b) => a - b).join(','));
  return <fieldset className="choice"><legend>{single ? 'Choose one' : 'Tick every one that fits'}</legend>
    {options.map((o, i) => <label key={i} className={picked.includes(i) ? 'on' : ''}><input type={single ? 'radio' : 'checkbox'} name={name} checked={picked.includes(i)} onChange={() => toggle(i)} /><span>{inline(o)}</span></label>)}
  </fieldset>;
}
/** The right options written out, for solutions. */
export const choiceText = (options: string[], solution: string) => parseChoice(solution).map((i) => `- ${options[i]}`).join('\n');
