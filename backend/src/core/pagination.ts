import { z } from 'zod';
import { badRequest } from './errors.js';

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20)
});

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export const parsePagination = (query: RequestQuery): { page: number; pageSize: number; offset: number } => {
  const result = paginationSchema.safeParse(query);
  if (!result.success) throw badRequest('INVALID_PAGINATION', 'Invalid pagination parameters', result.error.flatten());
  return { ...result.data, offset: (result.data.page - 1) * result.data.pageSize };
};

export type RequestQuery = Record<string, unknown>;

export const toPage = <T>(items: T[], page: number, pageSize: number, total: number): Page<T> => ({
  items,
  page,
  pageSize,
  total,
  totalPages: Math.ceil(total / pageSize)
});
