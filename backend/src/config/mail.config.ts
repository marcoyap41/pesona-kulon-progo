import { registerAs } from '@nestjs/config';

export type MailDriver = 'console' | 'smtp' | 'resend';

export default registerAs('mail', () => ({
  driver: (process.env.MAIL_DRIVER || 'console') as MailDriver,
  fromName: process.env.MAIL_FROM_NAME || 'Pesona Kulon Progo Admin',
  fromEmail: process.env.MAIL_FROM_EMAIL || 'no-reply@kulonprogokab.go.id',
  smtp: {
    host: process.env.SMTP_HOST || 'localhost',
    port: parseInt(process.env.SMTP_PORT || '1025', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  resendApiKey: process.env.RESEND_API_KEY || '',
}));
