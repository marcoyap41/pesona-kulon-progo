import { Prisma } from '@prisma/client';

/**
 * Mengonversi nilai Prisma BigInt -> string numerik dan Prisma Decimal -> number
 * secara rekursif agar aman di-serialize oleh JSON.stringify().
 */
export function serializePayload<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'bigint') {
    return value.toString() as unknown as T;
  }

  if (value instanceof Date) {
    return value.toISOString() as unknown as T;
  }

  if (Prisma.Decimal.isDecimal(value)) {
    return value.toNumber() as unknown as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializePayload(item)) as unknown as T;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(
      ([k, v]) => [k, serializePayload(v)],
    );
    return Object.fromEntries(entries) as T;
  }

  return value;
}
