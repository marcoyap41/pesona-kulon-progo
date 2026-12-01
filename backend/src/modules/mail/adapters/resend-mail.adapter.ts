import { HttpStatus, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { AppException, ErrorCode } from '../../../common';
import { MailTransport } from '../mail.interface';

export class ResendMailAdapter implements MailTransport {
  private readonly logger = new Logger(ResendMailAdapter.name);
  private readonly client: Resend;
  private readonly fromAddress: string;

  constructor(apiKey: string, fromName: string, fromEmail: string) {
    if (!apiKey) {
      throw new AppException(
        ErrorCode.INTERNAL_ERROR,
        'RESEND_API_KEY wajib diisi ketika MAIL_DRIVER=resend.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
    this.client = new Resend(apiKey);
    this.fromAddress = `${fromName} <${fromEmail}>`;
  }

  async sendMail(params: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<void> {
    const { error } = await this.client.emails.send({
      from: this.fromAddress,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    if (error) {
      this.logger.error(`Resend error: ${error.message}`);
      throw new AppException(
        ErrorCode.INTERNAL_ERROR,
        'Gagal mengirim email verifikasi. Silakan coba beberapa saat lagi.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
