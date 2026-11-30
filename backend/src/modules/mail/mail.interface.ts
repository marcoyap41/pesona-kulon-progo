export interface SendOtpEmailParams {
  to: string;
  name: string;
  otpCode: string;
  expiresMinutes: number;
}

export interface SendAccountCreatedEmailParams {
  to: string;
  name: string;
  role: string;
  loginUrl: string;
}

export interface SendPasswordResetEmailParams {
  to: string;
  name: string;
  loginUrl: string;
}

export interface MailTransport {
  sendMail(params: {
    to: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<void>;
}
