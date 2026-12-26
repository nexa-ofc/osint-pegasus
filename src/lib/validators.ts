import { z } from "zod";

export const usernameSchema = z
  .string()
  .min(2)
  .max(40)
  .regex(/^[a-zA-Z0-9._-]+$/);

export const emailSchema = z.string().email().max(254);

export const domainSchema = z
  .string()
  .min(3)
  .max(253)
  .regex(/^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i);

export function parseBody<T>(schema: z.ZodSchema<T>, data: unknown): { ok: true; value: T } | { ok: false; error: string } {
  const res = schema.safeParse(data);
  if (!res.success) return { ok: false, error: res.error.issues[0]?.message ?? "invalid input" };
  return { ok: true, value: res.data };
}
