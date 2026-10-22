import { Resend as ResendClient } from "resend";

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: SendEmailOptions): Promise<{ success: boolean; id?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[EMAIL DEV] Missing RESEND_API_KEY or AUTH_EMAIL_FROM, skipping email to ${to}: ${subject}`);
      return { success: false };
    }
    console.error(`[EMAIL] Missing RESEND_API_KEY or AUTH_EMAIL_FROM in production, cannot send email to ${to}`);
    return { success: false };
  }

  let sendTo = to;
  let sendSubject = subject;

  const redirect = process.env.EMAIL_DEV_REDIRECT_TO?.trim();
  if (process.env.NODE_ENV !== "production" && redirect) {
    console.log(`[EMAIL DEV] Redirecting email for ${to} to ${redirect}: ${subject}`);
    sendTo = redirect;
    sendSubject = `[dev → ${to}] ${subject}`;
  }

  const resend = new ResendClient(apiKey);
  const payload: Parameters<typeof resend.emails.send>[0] = {
    from,
    to: sendTo,
    subject: sendSubject,
    text,
  };
  if (html) {
    payload.html = html;
  }

  const { data, error } = await resend.emails.send(payload);

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }

  return { success: true, id: data?.id };
}
