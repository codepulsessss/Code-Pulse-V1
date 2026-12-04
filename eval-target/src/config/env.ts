export interface AppEnv {
  port: number;
  jwtSecret: string;
  databaseUrl: string;
  smtpHost: string;
  nodeEnv: string;
}

export function loadEnv(
  source: Record<string, string | undefined> = process.env,
): AppEnv {
  const jwtSecret = source.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is required');
  }

  const databaseUrl = source.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required');
  }

  return {
    port: Number(source.PORT ?? 8080),
    jwtSecret,
    databaseUrl,
    smtpHost: source.SMTP_HOST ?? 'localhost',
    nodeEnv: source.NODE_ENV ?? 'development',
  };
}
