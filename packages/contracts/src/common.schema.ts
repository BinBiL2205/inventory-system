import { z } from 'zod';
import { DECIMAL_STRING_REGEX, parseDecimalString, toFixed4 } from './decimal';

/**
 * Schema Zod untuk angka desimal (qty atau uang) yang dikirim sebagai string.
 * Menjamin format NUMERIC(18,4) dan menormalisasi ke `.toFixed(4)`.
 */
export const decimalStringSchema = z
  .string()
  .trim()
  .regex(DECIMAL_STRING_REGEX, 'Harus berupa string angka desimal (maksimal 4 angka di belakang koma)')
  .transform((val) => toFixed4(val));

/**
 * Schema Zod untuk angka desimal positif (> 0), dinormalisasi ke `.toFixed(4)`.
 */
export const positiveDecimalStringSchema = z
  .string()
  .trim()
  .regex(DECIMAL_STRING_REGEX, 'Harus berupa string angka desimal (maksimal 4 angka di belakang koma)')
  .refine((val) => parseDecimalString(val).gt(0), {
    message: 'Nilai harus lebih besar dari 0',
  })
  .transform((val) => toFixed4(val));

/**
 * Format error API terstandar: `{ code, message, details }`.
 */
export const apiErrorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;
