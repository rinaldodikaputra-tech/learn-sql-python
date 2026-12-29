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

type PyRule = [kind: string, when: RegExp, say: (m: RegExpMatchArray) => [string, string]];
// The first rule that fits is used. Special cases come before general ones.
const PY_RULES: PyRule[] = [
  ['NameError', /name '([^']+)'/, (m) => [`Python does not know ${m[1]}`, 'Check the spelling, including capital letters. Make sure the line that creates it runs first. Text needs quotes.']],
  ['IndentationError', /./, () => ['The spaces at the start of a line are off', 'Lines inside if, for and def must start with 4 spaces. Lines outside must not.']],
  ['SyntaxError', /never closed/, () => ['Python cannot read this line', 'A bracket is opened but not closed.']],
  ['SyntaxError', /unterminated/, () => ['Python cannot read this line', 'A quote is not closed.']],
  ['SyntaxError', /expected ':'/, () => ['Python cannot read this line', 'This line needs a colon (:) at the end.']],
  ['SyntaxError', /Maybe you meant '=='/, () => ['One = or two?', 'One = saves a value in a variable. To compare two values, use ==.']],
  ['SyntaxError', /'return' outside function/, () => ['return only works inside a function', 'Check the spaces: the return line must be indented under def.']],
  ['SyntaxError', /./, () => ['Python cannot read this line', 'Look for a missing bracket, quote, comma or colon, here or on the line above.']],
  ['UnboundLocalError', /variable '([^']+)'/, (m) => [`${m[1]} has no value yet inside the function`, 'Give it a value first, inside the function, or pass it in as an input.']],
  ['MergeError', /not a (one-to|many-to)/, () => ['The merge found repeated keys', 'You asked pandas to check that the key is unique, and it is not. Look for duplicates in the table that should have one row per key.']],
  ['MergeError', /./, () => ['pandas cannot merge these tables', 'Check that the column in on= exists in both tables, with the same name.']],
  ['ValueError', /truth value of a (Series|DataFrame) is ambiguous/, () => ['Python wants one True or False, but got a whole column', 'To combine conditions in pandas, use & and | instead of and and or. Put each condition in its own brackets.']],
  ['ValueError', /You are trying to merge on (.+)/, () => ['The key columns have different types', 'One table has text and the other has numbers. Convert one of them first, for example with .astype(int).']],
  ['ValueError', /invalid literal for int\(\)[^:]*: (.+)/, (m) => [`${m[1]} cannot be turned into a whole number`, 'Only text such as "250" works. Remove dots, commas, spaces and words first. An empty text also fails.']],
  ['ValueError', /could not convert string to float: (.+)/, (m) => [`${m[1]} cannot be turned into a number`, 'Remove spaces, currency signs and thousands separators first.']],
  ['ValueError', /time data .* (doesn't match|does not match) format|unconverted data/, () => ['A date does not fit the format you gave', 'Compare the date in your data with the format: %d is the day, %m the month, %Y the year with 4 digits.']],
  ['JSONDecodeError', /./, () => ['This text is not valid JSON', 'Print the first part of the text. You may have received an error page instead of data.']],
  ['ValueError', /./, () => ['The value has the right type but cannot be used', 'Print the value to see what it really is.']],
  ['TypeError', /missing \d+ required positional argument.*: (.+)/, (m) => [`The function needs one more input: ${m[1]}`, 'Look at the def line and give every input a value.']],
  ['TypeError', /takes .* positional arguments? but .* given/, () => ['The function got too many inputs', 'Count the names in the brackets of the def line, and compare with the line that calls it.']],
  ['TypeError', /'NoneType'/, () => ['One of the values is None, which means "nothing"', 'Often a function prints its result but does not return it. Check that it ends with return.']],
  ['TypeError', /Cannot perform '(rand_|ror_|and_|or_)|unsupported operand type\(s\) for [&|]/, () => ['The conditions are not in brackets', 'With & and |, every condition needs its own brackets: (df["a"] > 1) & (df["b"] == 2).']],
  ['TypeError', /tz-naive and tz-aware/, () => ['One time has a timezone and the other does not', 'Give both a timezone, or remove it from both, before you compare them.']],
  ['TypeError', /'(\w+)' object is not callable/, (m) => [`You used round brackets on a ${m[1] === 'str' ? 'text' : m[1]}`, 'Round brackets call a function. For a position or a key, use square brackets. Also check that you did not name a variable print, list or sum.']],
  ['TypeError', /list indices must be integers/, () => ['A list needs a number as its position', 'You used text. Is this a list of dictionaries? Then take one item first, with a loop or [0].']],
  ['TypeError', /str.*(int|float)|(int|float).*str/, () => ['Two kinds of value do not fit together', 'You are mixing text and a number. Use int() or float() to turn text into a number, or str() to turn a number into text.']],
  ['TypeError', /./, () => ['Two kinds of value do not fit together', 'Check what type each value is with type().']],
  ['KeyError', /([\s\S]+)/, (m) => [`There is no key or column called ${m[1]}`, 'Check the spelling and the capital letters. For a table, print df.columns. For a dictionary, .get() allows for a missing key.']],
  ['IndexError', /./, () => ['That position does not exist in the list', 'Positions start at 0, so a list of 3 items has positions 0, 1 and 2.']],
  ['AttributeError', /'NoneType' object has no attribute '([^']+)'/, (m) => [`There is nothing here to take ${m[1]} from`, 'The value is None. Often a search on a web page or in a list found nothing. Check the line that created it.']],
  ['AttributeError', /'DataFrame' object has no attribute '([^']+)'/, (m) => [`The table has no column or method called ${m[1]}`, 'Check the spelling. For a column, use df["name"].']],
  ['AttributeError', /./, () => ['This kind of value does not have that', 'Check the spelling after the dot, and check the type of the value before it.']],
  ['ZeroDivisionError', /./, () => ['Division by zero', 'Check the number below the line before dividing.']],
  ['FileNotFoundError', /./, () => ['That file is not here', 'Check the file name, including the ending such as .csv.']],
  ['UnicodeDecodeError', /./, () => ['The file uses another way of storing letters', 'Try encoding="latin-1" when you open the file.']],
  ['ParserError', /Expected (\d+) fields/, () => ['The rows of this file do not all have the same number of columns', 'Look at the first lines of the file. There may be a title above the header, or a different separator (sep=).']],
  ['HTTPError', /(\d{3})/, (m) => [`The website answered with error ${m[1]}`, m[1] === '404' ? 'The address does not exist. Check the spelling.' : m[1] === '401' || m[1] === '403' ? 'You are not allowed in. Check your key and how you send it.' : m[1] === '429' ? 'You asked too often. Wait, then try again more slowly.' : 'Numbers from 400 mean that something is wrong with your request. From 500, something is wrong on their side.']],
  ['ConnectionError', /./, () => ['That website cannot be reached from here', 'The app works offline and only knows the practice websites in the lessons.']],
  ['ModuleNotFoundError', /'([^']+)'/, (m) => [`${m[1]} is not available here`, 'Check the spelling. Only the packages used in the lessons are included.']],
  ['EOFError', /./, () => ['input() does not work here', 'Put the value in a variable at the top of your code instead.']],
  ['AssertionError', /([\s\S]*)/, (m) => ['Your own check failed', m[1] ? `The check says: ${m[1]}` : 'The condition after assert is False. Print both sides to compare them.']],
  ['RecursionError', /./, () => ['A function keeps calling itself', 'Check that the function does not use its own name inside.']],
];

export function explainSqlError(raw: string, code: string): PlainError {
  const line = Number(raw.match(/LINE (\d+):/)?.[1]) || undefined;
  const text = raw.split(/\n\s+at /)[0].trim();
  for (const [re, f] of SQL_RULES) {
    const m = text.match(re);
    if (m) { const [title, help] = f(m, code); return { title, help, line, raw: text }; }
  }
  return { title: 'The query could not run', help: 'Read the message below. The first few words usually say what went wrong.', line, raw: text };
}
export function explainPyError(e: { type: string; kinds?: string[]; message: string; line: number | null }): PlainError {
  const kinds = e.kinds ?? [e.type];
  let said: [string, string] = ['Your code stopped with an error', 'Read the message below. It usually names the problem.'];
  for (const [kind, when, say] of PY_RULES) {
    const m = kinds.includes(kind) && (e.message || ' ').match(when);
    if (m) { said = say(m); break; }
  }
  return { title: said[0], help: said[1], line: e.line ?? undefined, raw: `${e.type}: ${e.message}` };
}
