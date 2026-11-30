import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedAdmin } from '../interfaces/authenticated-user.interface';

export const CurrentUser = createParamDecorator(
  (
    data: keyof AuthenticatedAdmin | undefined,
    ctx: ExecutionContext,
  ): AuthenticatedAdmin | AuthenticatedAdmin[keyof AuthenticatedAdmin] | undefined => {
    const request = ctx
      .switchToHttp()
      .getRequest<{ user?: AuthenticatedAdmin }>();
    const user = request.user;
    if (!user) return undefined;
    return data ? user[data] : user;
  },
);
