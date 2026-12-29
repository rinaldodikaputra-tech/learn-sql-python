// Turns engine errors into plain language. The original message is always shown too.
export interface PlainError { title: string; help: string; line?: number; raw: string }
type Rule = [RegExp, (m: RegExpMatchArray, code: string) => [string, string]];

const SQL_RULES: Rule[] = [
  [/Referenced column "([^"]+)" not found[\s\S]*?Candidate bindings: ([^\n]+)/, (m, code) => new RegExp(`"${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(code)
    ? [`"${m[1]}" was read as a column name`, 'Double quotes mean "column name". For text, use single quotes, like \'Jakarta\'.']
    : [`There is no column called ${m[1]}`, `Check the spelling. Close matches: ${m[2].replaceAll('"', '')}.`]],
  [/Referenced column "([^"]+)" not found/, (m) => [`There is no column called ${m[1]}`, 'Check the spelling in the table list. If it is text, put it in single quotes.']],
  [/Referenced table "([^"]+)" not found/, (m) => [`${m[1]} is not one of the tables in this query`, 'Name the table in FROM or JOIN first, then use that same name.']],
  [/Table with name (\S+) does not exist/, (m) => [`There is no table called ${m[1]}`, 'Check the spelling. Tables: users, kyc, deposits, trades, instruments, fx_rates, push_campaigns, push_sends, experiments, experiment_assignments.']],
  [/column "([^"]+)" must appear in the GROUP BY/, (m) => [`${m[1]} needs a decision`, `Each result row now covers many rows. Add ${m[1]} to GROUP BY, or wrap it in something like COUNT or MAX.`]],
  [/aggregates? (?:functions? )?(?:are )?not allowed in WHERE|WHERE clause cannot contain aggregates/i, () => ['WHERE cannot use totals', 'WHERE looks at single rows before grouping. To filter on a total, use HAVING after GROUP BY.']],
  [/Ambiguous reference to column name "([^"]+)"/, (m) => [`More than one table has ${m[1]}`, `Say which one you mean, for example users.${m[1]}.`]],
  [/Could not convert string '([^']*)' to (\w+)/, (m) => [`'${m[1]}' cannot be turned into ${/INT|DOUBLE|DECIMAL/.test(m[2]) ? 'a number' : 'a date'}`, 'You are comparing or combining two different types. Check which column holds text and which holds numbers.']],
  [/invalid (?:date|timestamp) field format: "([^"]*)"/i, (m) => [`"${m[1]}" is not a date I can read`, "Write dates as 'YYYY-MM-DD', for example '2026-03-15'."]],
  [/Scalar Function with name (\S+) does not exist/, (m) => [`There is no function called ${m[1]}`, 'Check the spelling. Some BigQuery functions have another name here.']],
  [/No function matches the given name and argument types '([^']+)'/, (m) => [`${m[1].split('(')[0]} does not work on this kind of value`, 'Check that you are giving it the right type, such as a number and not text.']],
  [/unterminated quoted/i, () => ['A quote is not closed', "Every ' needs a second ' at the end of the text."]],
  [/syntax error at end of input/, () => ['The query stops too early', 'Something is unfinished. Look for a missing bracket, or a word such as FROM or WHERE with nothing after it.']],
  [/syntax error at or near "([^"]+)"/, (m) => /^(from|where|order|group|limit|having)$/i.test(m[1])
    ? [`Something is wrong just before ${m[1].toUpperCase()}`, 'Common causes: an extra comma before it, or the parts are in the wrong order. The order is SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.']
    : [`I got stuck at "${m[1]}"`, 'The mistake is there or just before it. Look for a typo, a missing comma, or text without single quotes.']],
];

const PY_RULES: Record<string, (msg: string) => [string, string]> = {
  NameError: (m) => [`Python does not know ${m.match(/name '([^']+)'/)?.[1] ?? 'that name'}`, 'Check the spelling, including capital letters. Make sure the line that creates it runs first. Text needs quotes.'],
  SyntaxError: (m) => ['Python cannot read this line', /never closed/.test(m) ? 'A bracket is opened but not closed.' : /unterminated string/.test(m) ? 'A quote is not closed.' : /expected ':'/.test(m) ? 'This line needs a colon (:) at the end.' : 'Look for a missing bracket, quote, comma or colon, here or on the line above.'],
  IndentationError: () => ['The spaces at the start of a line are off', 'Lines inside if, for and def must start with 4 spaces. Lines outside must not.'],
  TypeError: (m) => ['Two kinds of value do not fit together', /str/.test(m) && /int|float/.test(m) ? 'You are mixing text and a number. Use int() or float() to turn text into a number, or str() to turn a number into text.' : 'Check what type each value is with type().'],
  KeyError: (m) => [`There is no key called ${m}`, 'Check the spelling, or use .get() to allow for a missing key.'],
  IndexError: () => ['That position does not exist in the list', 'Positions start at 0, so a list of 3 items has positions 0, 1 and 2.'],
  ValueError: () => ['The value has the right type but cannot be used', 'Often this is text such as "abc" given to int(). Print the value to see what it really is.'],
  AttributeError: () => ['This kind of value does not have that', 'Check the spelling after the dot, and check the type of the value before it.'],
  ZeroDivisionError: () => ['Division by zero', 'Check the number below the line before dividing.'],
  FileNotFoundError: () => ['That file is not here', 'Check the file name, including the ending such as .csv.'],
  ModuleNotFoundError: (m) => [`${m.match(/'([^']+)'/)?.[1] ?? 'That package'} is not available here`, 'Check the spelling. Only the packages used in the lessons are included.'],
};

export function explainSqlError(raw: string, code: string): PlainError {
  const line = Number(raw.match(/LINE (\d+):/)?.[1]) || undefined;
  const text = raw.split(/\n\s+at /)[0].trim();
  for (const [re, f] of SQL_RULES) {
    const m = text.match(re);
    if (m) { const [title, help] = f(m, code); return { title, help, line, raw: text }; }
  }
  return { title: 'The query could not run', help: 'Read the message below. The first few words usually say what went wrong.', line, raw: text };
}
export function explainPyError(e: { type: string; message: string; line: number | null }): PlainError {
  const [title, help] = PY_RULES[e.type]?.(e.message) ?? ['Your code stopped with an error', 'Read the message below. It usually names the problem.'];
  return { title, help, line: e.line ?? undefined, raw: `${e.type}: ${e.message}` };
}
