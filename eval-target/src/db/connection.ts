export interface ExecuteResult {
  affectedRows: number;
}

export interface Database {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  execute(sql: string, params?: unknown[]): Promise<ExecuteResult>;
  transaction<T>(work: (tx: Database) => Promise<T>): Promise<T>;
}

let current: Database | undefined;

export function setDatabase(database: Database): void {
  current = database;
}

export function getDatabase(): Database {
  if (!current) {
    throw new Error('Database has not been initialised');
  }
  return current;
}
