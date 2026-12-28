import type { TransformFnParams } from 'class-transformer';

function getRawValue(params: TransformFnParams): unknown {
  const { value, obj, key } = params;
  if (obj && typeof obj === 'object' && key in (obj as Record<string, unknown>)) {
    return (obj as Record<string, unknown>)[key];
  }
  return value;
}

export function trimRequiredString(params: TransformFnParams): unknown {
  const raw = getRawValue(params);
  return typeof raw === 'string' ? raw.trim() : raw;
}

export function trimNullableString(params: TransformFnParams): unknown {
  const raw = getRawValue(params);
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed === '' ? null : trimmed;
  }
  return raw;
}

export function trimOptionalString(params: TransformFnParams): unknown {
  const raw = getRawValue(params);
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed === '' ? undefined : trimmed;
  }
  return raw;
}

export function toNullableNumber(params: TransformFnParams): unknown {
  const raw = getRawValue(params);
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed === '') return null;
    const parsed = Number(trimmed);
    return Number.isNaN(parsed) ? raw : parsed;
  }
  return raw;
}

export function toOptionalBoolean(params: TransformFnParams): unknown {
  const raw = getRawValue(params);
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (raw === true || raw === 'true') return true;
  if (raw === false || raw === 'false') return false;
  return raw;
}
