import { request } from '@playwright/test';
import { env } from './env';

/**
 * Fail fast with a readable message when the application under test is not reachable,
 * instead of letting every single test time out.
 */
export default async function globalSetup(): Promise<void> {
  const ctx = await request.newContext({ baseURL: env.baseUrl });
  try {
    const res = await ctx.get(`${env.apiPrefix}/healthcheck`, { timeout: 10_000 });
    if (!res.ok()) {
      throw new Error(`healthcheck returned HTTP ${res.status()}`);
    }
  } catch (error) {
    throw new Error(
      `Rolnopol is not reachable at ${env.baseUrl} (TEST_ENV=${env.name}). ` +
        `Start the application (see README) or point BASE_URL at a running instance. Cause: ${String(error)}`,
      { cause: error },
    );
  } finally {
    await ctx.dispose();
  }
}
