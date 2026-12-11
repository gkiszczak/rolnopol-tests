import { z } from 'zod';

const envelopeMeta = {
  success: z.literal(true),
  timestamp: z.iso.datetime(),
  message: z.string().optional(),
};

type SuccessEnvelope<T extends z.ZodType> = z.ZodObject<typeof envelopeMeta & { data: T }>;

/** Every Rolnopol endpoint wraps its payload in the same envelope. */
export function successEnvelope<T extends z.ZodType>(data: T): SuccessEnvelope<T> {
  return z.object({ ...envelopeMeta, data });
}
