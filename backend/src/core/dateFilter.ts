import { z } from 'zod';
import { badRequest } from './errors.js';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const parseDateRange = (fromValue: unknown, toValue: unknown): { from?: string; to?: string } => {
  const from = fromValue === undefined ? undefined : dateSchema.safeParse(fromValue);
  const to = toValue === undefined ? undefined : dateSchema.safeParse(toValue);
  if ((from && !from.success) || (to && !to.success)) {
    throw badRequest('INVALID_DATE_RANGE', 'Dates must use the YYYY-MM-DD format');
  }
  const fromDate = from?.success ? from.data : undefined;
  const toDate = to?.success ? to.data : undefined;
  for (const value of [fromDate, toDate]) {
    if (value) {
      const parsed = new Date(`${value}T00:00:00.000Z`);
      if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
        throw badRequest('INVALID_DATE_RANGE', 'Date is not a valid calendar date');
      }
    }
  }
  if (fromDate && toDate && fromDate > toDate) throw badRequest('INVALID_DATE_RANGE', 'Start date must not be after end date');
  return {
    ...(fromDate ? { from: `${fromDate}T00:00:00.000Z` } : {}),
    ...(toDate ? { to: `${toDate}T23:59:59.999Z` } : {})
  };
};
