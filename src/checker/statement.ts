// The practice database is read-only, so one lesson can never damage the data for the next.
/** Removes comments and the contents of quoted text, keeping the rest in place. */
export function stripSql(sql: string): string {
  return sql.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|--[^\n]*|\/\*[\s\S]*?\*\//g, (m) => (m[0] === "'" ? "''" : m[0] === '"' ? '""' : ' '));
}
export function guardSql(sql: string): string | null {
  const parts = stripSql(sql).split(';').map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return 'There is no query to run yet. Type one in the editor first.';
  if (parts.length > 1) return 'Run one query at a time. Delete the extra query, or the semicolon (;) in the middle.';
  const first = parts[0].match(/^\(*\s*([a-z]+)/i)?.[1]?.toLowerCase() ?? '';
  if (/^(insert|update|delete|drop|create|alter|truncate|copy|attach|install|load|set|call|merge|export|import|detach|use|begin|commit)$/.test(first)) {
    return `The practice data is read-only, so ${first.toUpperCase()} does not run here. Start your query with SELECT.`;
  }
  return null;
}
