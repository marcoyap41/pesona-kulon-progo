import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailDriver } from '../../config/mail.config';
import { ConsoleMailAdapter } from './adapters/console-mail.adapter';
import { ResendMailAdapter } from './adapters/resend-mail.adapter';
import { SmtpMailAdapter } from './adapters/smtp-mail.adapter';
import {
  MailTransport,
  SendAccountCreatedEmailParams,
  SendOtpEmailParams,
  SendPasswordResetEmailParams,
} from './mail.interface';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: MailTransport;

  constructor(private readonly configService: ConfigService) {
    const driver = this.configService.get<MailDriver>('mail.driver') || 'console';
    const fromName =
      this.configService.get<string>('mail.fromName') ||
      'Pesona Kulon Progo Admin';
    const fromEmail =
      this.configService.get<string>('mail.fromEmail') ||
      'no-reply@kulonprogokab.go.id';

    if (driver === 'smtp') {
      this.transport = new SmtpMailAdapter({
        host: this.configService.get<string>('mail.smtp.host') || 'localhost',
        port: this.configService.get<number>('mail.smtp.port') || 1025,
        secure: this.configService.get<boolean>('mail.smtp.secure') || false,
        user: this.configService.get<string>('mail.smtp.user') || '',
        pass: this.configService.get<string>('mail.smtp.pass') || '',
        fromName,
        fromEmail,
      });
    } else if (driver === 'resend') {
      this.transport = new ResendMailAdapter(
        this.configService.get<string>('mail.resendApiKey') || '',
        fromName,
        fromEmail,
      );
    } else {
      this.transport = new ConsoleMailAdapter();
    }

    this.logger.log(`MailService initialized with driver: ${driver}`);
  }

  async sendOtpEmail(params: SendOtpEmailParams): Promise<void> {
    const subject = 'Kode Verifikasi OTP Admin — Pesona Kulon Progo';
    const text = [
      `Halo ${params.name},`,
      '',
      `Kode OTP login Admin CMS Pesona Kulon Progo Anda adalah: ${params.otpCode}`,
      `Kode ini berlaku selama ${params.expiresMinutes} menit dan tidak boleh dibagikan kepada siapa pun.`,
      '',
      'Jika Anda tidak merasa melakukan permintaan login ini, segera hubungi Super Admin / PIC Dinas Pariwisata.',
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1e293b;">
        <h2 style="color: #0f172a; margin-bottom: 8px;">Verifikasi Login Admin CMS</h2>
        <p>Halo <strong>${this.escapeHtml(params.name)}</strong>,</p>
        <p>Gunakan kode OTP 6 digit berikut untuk menyelesaikan login ke dashboard <strong>Pesona Kulon Progo</strong>:</p>
        <div style="margin: 24px 0; padding: 16px; background: #f1f5f9; border-radius: 8px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">
          ${this.escapeHtml(params.otpCode)}
        </div>
        <p style="font-size: 13px; color: #475569;">Kode ini berlaku selama <strong>${params.expiresMinutes} menit</strong>. Jangan bagikan kode ini kepada siapa pun.</p>
      </div>
    `;

    await this.transport.sendMail({
      to: params.to,
      subject,
      text,
      html,
    });
  }

  async sendAccountCreatedNotice(
    params: SendAccountCreatedEmailParams,
  ): Promise<void> {
    const subject = 'Akun Admin CMS Pesona Kulon Progo Dibuat';
    const text = [
      `Halo ${params.name},`,
      '',
      `Akun Anda dengan peran ${params.role} telah dibuat pada CMS Pesona Kulon Progo.`,
      `Silakan login melalui: ${params.loginUrl}`,
      'Saat login, sistem akan mengirimkan kode OTP 6 digit ke alamat email ini.',
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1e293b;">
        <h2 style="color: #0f172a;">Akun Admin Baru</h2>
        <p>Halo <strong>${this.escapeHtml(params.name)}</strong>,</p>
        <p>Akun Anda dengan peran <strong>${this.escapeHtml(params.role)}</strong> telah terdaftar di CMS <strong>Pesona Kulon Progo</strong>.</p>
        <p>Silakan masuk melalui <a href="${this.escapeHtml(params.loginUrl)}">${this.escapeHtml(params.loginUrl)}</a>. Saat login, kode OTP 6 digit akan dikirimkan ke email ini.</p>
      </div>
    `;

    await this.transport.sendMail({
      to: params.to,
      subject,
      text,
      html,
    });
  }

  async sendPasswordResetNotice(
    params: SendPasswordResetEmailParams,
  ): Promise<void> {
    const subject = 'Kata Sandi Akun Admin Direset — Pesona Kulon Progo';
    const text = [
      `Halo ${params.name},`,
      '',
      'Kata sandi akun Admin CMS Pesona Kulon Progo Anda baru saja direset oleh Super Admin.',
      `Silakan login kembali menggunakan kata sandi baru dari PIC akses melalui: ${params.loginUrl}`,
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1e293b;">
        <h2 style="color: #0f172a;">Pemberitahuan Reset Kata Sandi</h2>
        <p>Halo <strong>${this.escapeHtml(params.name)}</strong>,</p>
        <p>Kata sandi akun Admin CMS Pesona Kulon Progo Anda telah direset oleh Super Admin.</p>
        <p>Silakan login kembali melalui <a href="${this.escapeHtml(params.loginUrl)}">${this.escapeHtml(params.loginUrl)}</a>.</p>
      </div>
    `;

    await this.transport.sendMail({
      to: params.to,
      subject,
      text,
      html,
    });
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
