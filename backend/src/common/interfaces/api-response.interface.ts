export const STATISTIC_MONTHLY_DISCLAIMER =
  'Data rekap periode bulanan, bukan kondisi real-time.';

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface StatisticMetadata {
  periodLabel: string;
  source: string;
  unit: string;
  definition: string | null;
  updatedAt: string;
  disclaimer: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta | Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}
