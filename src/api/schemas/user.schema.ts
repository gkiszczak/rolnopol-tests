import { z } from 'zod';

export const userSchema = z.object({
  id: z.number().int().positive(),
  email: z.email(),
  displayedName: z.string().optional(),
  isActive: z.boolean(),
});

export const authDataSchema = z.object({
  user: userSchema,
  token: z.jwt(),
  expiration: z.object({ hours: z.number().positive() }),
  loginTime: z.iso.datetime(),
});

export type User = z.infer<typeof userSchema>;
export type AuthData = z.infer<typeof authDataSchema>;

/** What a client sends to POST /register. */
export interface UserCredentials {
  email: string;
  password: string;
  displayedName?: string;
}
