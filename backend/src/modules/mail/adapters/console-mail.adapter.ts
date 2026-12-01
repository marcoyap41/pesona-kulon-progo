import { Logger } from '@nestjs/common';
import { MailTransport } from '../mail.interface';

export class ConsoleMailAdapter implements MailTransport {
  private readonly logger = new Logger(ConsoleMailAdapter.name);

  async sendMail(params: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<void> {
    this.logger.log(
      `\n[MAIL_DRIVER=console] To: ${params.to}\nSubject: ${params.subject}\n${params.text}`,
    );
  }
}
