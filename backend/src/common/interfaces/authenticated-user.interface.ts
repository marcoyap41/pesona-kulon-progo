import { AdminRole } from '@prisma/client';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  sessionId: string;
}

export interface JwtAccessPayload {
  sub: string;
  email: string;
  role: AdminRole;
  sessionId: string;
  purpose: 'ADMIN_ACCESS';
}

export interface JwtOtpChallengePayload {
  sub: string;
  challengeId: string;
  purpose: 'ADMIN_OTP_CHALLENGE';
}
