import { registerAs } from '@nestjs/config';

export default registerAs('auth', () => ({
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET ||
    'dev-access-secret-change-in-production-64-chars-minimum',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    'dev-refresh-secret-change-in-production-64-chars-minimum',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  otpHmacSecret:
    process.env.OTP_HMAC_SECRET ||
    'dev-otp-hmac-secret-change-in-production-64-chars-minimum',
  otpTtlSeconds: parseInt(process.env.OTP_TTL_SECONDS || '300', 10),
  otpMaxAttempts: parseInt(process.env.OTP_MAX_ATTEMPTS || '5', 10),
  otpResendCooldownSeconds: parseInt(
    process.env.OTP_RESEND_COOLDOWN_SECONDS || '60',
    10,
  ),
}));
