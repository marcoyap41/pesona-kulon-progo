import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SKIP_ENVELOPE_KEY } from '../decorators/skip-envelope.decorator';
import { ApiSuccessResponse } from '../interfaces/api-response.interface';
import { serializePayload } from '../utils/bigint.util';

interface ControllerEnvelopeShape {
  data: unknown;
  meta?: Record<string, unknown>;
  message?: string;
}

function isControllerEnvelopeShape(
  value: unknown,
): value is ControllerEnvelopeShape {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const keys = Object.keys(value);
  return (
    'data' in value &&
    keys.every((k) => k === 'data' || k === 'meta' || k === 'message')
  );
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<unknown> | T>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<unknown> | T> {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_ENVELOPE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skip) {
      return next.handle().pipe(map((val) => serializePayload(val)));
    }

    return next.handle().pipe(
      map((payload) => {
        if (
          typeof payload === 'object' &&
          payload !== null &&
          'success' in payload &&
          'data' in payload &&
          (payload as Record<string, unknown>).success === true
        ) {
          return serializePayload(
            payload,
          ) as unknown as ApiSuccessResponse<unknown>;
        }

        if (isControllerEnvelopeShape(payload)) {
          return serializePayload({
            success: true as const,
            message: payload.message ?? 'OK',
            data: payload.data,
            ...(payload.meta ? { meta: payload.meta } : {}),
          });
        }

        return serializePayload({
          success: true as const,
          message: 'OK',
          data: payload ?? null,
        });
      }),
    );
  }
}
