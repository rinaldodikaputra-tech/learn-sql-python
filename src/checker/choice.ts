// Checks tick-the-right-ones answers, written as option numbers such as "0,2".
export const parseChoice = (s: string) => [...new Set(s.split(',').map((x) => x.trim()).filter(Boolean).map(Number))].sort((a, b) => a - b);
export function checkChoice(answer: string, solution: string): { pass: boolean; message: string } {
  const a = parseChoice(answer), s = parseChoice(solution);
  if (!a.length) return { pass: false, message: 'Tick at least one option first.' };
  const extra = a.filter((x) => !s.includes(x)).length, missing = s.filter((x) => !a.includes(x)).length;
  const parts = [`${a.length - extra} of your ticks ${a.length - extra === 1 ? 'is' : 'are'} right.`];
  if (extra) parts.push(`${extra} should not be ticked.`);
  if (missing) parts.push(`${missing} ${missing === 1 ? 'is' : 'are'} missing.`);
  return { pass: !extra && !missing, message: parts.join(' ') };
}
