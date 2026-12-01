import { Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { MailTransport } from '../mail.interface';

export interface SmtpAdapterOptions {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
}

export class SmtpMailAdapter implements MailTransport {
  private readonly logger = new Logger(SmtpMailAdapter.name);
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(options: SmtpAdapterOptions) {
    this.fromAddress = `"${options.fromName}" <${options.fromEmail}>`;
    this.transporter = nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: options.secure,
      ...(options.user && options.pass
        ? {
            auth: {
              user: options.user,
              pass: options.pass,
            },
          }
        : {}),
    });
  }

  async sendMail(params: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    this.logger.debug(`SMTP email sent to ${params.to}`);
  }
}
