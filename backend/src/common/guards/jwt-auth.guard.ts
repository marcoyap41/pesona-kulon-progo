import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { ErrorCode, AppException } from '../constants/error-codes.constant';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import {
  AuthenticatedAdmin,
  JwtAccessPayload,
} from '../interfaces/authenticated-user.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedAdmin }>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Autentikasi diperlukan. Silakan login terlebih dahulu.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    let payload: JwtAccessPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtAccessPayload>(token, {
        secret: this.configService.get<string>('auth.jwtAccessSecret'),
      });
    } catch {
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Sesi login tidak valid atau telah berakhir.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (payload.purpose !== 'ADMIN_ACCESS' || !payload.sub || !payload.sessionId) {
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Token akses tidak valid untuk endpoint ini.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const session = await this.prisma.adminSession.findUnique({
      where: { id: payload.sessionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        },
      },
    });

    if (
      !session ||
      session.userId !== payload.sub ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      throw new AppException(
        ErrorCode.UNAUTHORIZED,
        'Sesi Anda telah berakhir atau dicabut. Silakan login kembali.',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!session.user.isActive) {
      throw new AppException(
        ErrorCode.ACCOUNT_DISABLED,
        'Akun Anda telah dinonaktifkan. Hubungi Super Admin / PIC akses.',
        HttpStatus.FORBIDDEN,
      );
    }

    request.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      sessionId: session.id,
    };

    return true;
  }

  private extractBearerToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader || typeof authHeader !== 'string') {
      return null;
    }
    const [scheme, token] = authHeader.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      return null;
    }
    return token.trim();
  }
}
