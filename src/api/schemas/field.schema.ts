import { z } from 'zod';

export const fieldSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  name: z.string(),
  area: z.number(),
  district: z.string().optional(),
});

export type Field = z.infer<typeof fieldSchema>;

/** What a client sends to POST /fields. */
export interface NewField {
  name: string;
  area: number;
  district?: string;
}
