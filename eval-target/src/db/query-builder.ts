export interface WhereClause {
  clause: string;
  params: unknown[];
}

const COLUMN_PATTERN = /^[a-z_][a-z0-9_]*$/;

/**
 * Builds a parameterised WHERE clause from equality filters. Column names are
 * validated against a strict identifier pattern.
 */
export function buildWhere(filters: Record<string, unknown>): WhereClause {
  const parts: string[] = [];
  const params: unknown[] = [];

  for (const [column, value] of Object.entries(filters)) {
    if (value === undefined) {
      continue;
    }
    if (!COLUMN_PATTERN.test(column)) {
      throw new Error(`Invalid column name: ${column}`);
    }
    parts.push(`${column} = ?`);
    params.push(value);
  }

  return {
    clause: parts.length > 0 ? `WHERE ${parts.join(' AND ')}` : '',
    params,
  };
}

export function buildLimit(limit: number, offset: number): string {
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeOffset = Math.max(0, Math.floor(offset));
  return `LIMIT ${safeLimit} OFFSET ${safeOffset}`;
}

export function placeholders(count: number): string {
  return Array.from({ length: count }, () => '?').join(', ');
}
