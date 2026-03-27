export function sanitizeSql(sql: string): string {
  return sql.trim().replace(/;+$/, "");
}

export function isSelectOnly(sql: string): boolean {
  return sql.trim().toLowerCase().startsWith("select");
}

export function addLimitIfMissing(sql: string, limit = 100): string {
  if (sql.toLowerCase().includes("limit")) return sql;
  return `${sql} LIMIT ${limit}`;
}

export function prepareSql(
  sql: string,
): { ok: true; sql: string } | { ok: false; error: string } {
  const clean = sanitizeSql(sql);

  if (!isSelectOnly(clean)) {
    return { ok: false, error: "Only SELECT queries are allowed" };
  }

  return { ok: true, sql: addLimitIfMissing(clean) };
}
