import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

/**
 * Environment configuration.
 *
 * Precedence (first wins, dotenv never overrides a variable that is already set):
 *   1. real process environment (e.g. CI secrets, `BASE_URL=... npm test`)
 *   2. `.env` in the repo root (personal, git-ignored)
 *   3. `env/.env.<TEST_ENV>` (committed, one file per environment)
 */
const testEnv = process.env.TEST_ENV ?? 'local';
const root = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(root, '.env'), quiet: true });
dotenv.config({ path: path.join(root, 'env', `.env.${testEnv}`), quiet: true });

const schema = z.object({
  TEST_ENV: z.string().default('local'),
  BASE_URL: z.url(),
  API_PREFIX: z.string().startsWith('/').default('/api/v1'),
  CI: z.stringbool().default(false),
});

const parsed = schema.safeParse({ ...process.env, TEST_ENV: testEnv });
if (!parsed.success) {
  throw new Error(
    `Invalid test environment configuration (TEST_ENV=${testEnv}):\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = {
  name: parsed.data.TEST_ENV,
  baseUrl: parsed.data.BASE_URL.replace(/\/$/, ''),
  apiPrefix: parsed.data.API_PREFIX,
  isCI: parsed.data.CI,
} as const;

export type Env = typeof env;
