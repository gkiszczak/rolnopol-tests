/** Builders of the response envelope the real backend uses, so mocks stay contract-faithful. */
export function successBody(data: unknown, message?: string): object {
  return { success: true, timestamp: new Date().toISOString(), data, ...(message ? { message } : {}) };
}
