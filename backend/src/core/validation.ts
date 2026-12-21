import type { ZodType } from 'zod';
import { badRequest, notFound } from './errors.js';

export const parseInput = <T>(schema: ZodType<T>, value: unknown): T => {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw badRequest('VALIDATION_ERROR', 'Request validation failed', parsed.error.flatten());
  return parsed.data;
};

export const routeParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== 'string' || value.length === 0) throw notFound(name);
  return value;
};
