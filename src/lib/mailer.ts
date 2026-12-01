import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false, // STARTTLS on port 587
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOtpEmail({
  to,
  code,
  purpose,
}: {
  to: string;
  code: string;
  purpose: 'SIGNUP' | 'RESET_PASSWORD';
}) {
  const isSignup = purpose === 'SIGNUP';
  const subject = isSignup
    ? `${code} is your MakeYourLeads verification code`
    : `${code} is your MakeYourLeads password reset code`;

  const title = isSignup ? 'Verify your email address' : 'Reset your password';
  const subtitle = isSignup
    ? 'Use the 6-digit verification code below to complete your MakeYourLeads account registration.'
    : 'Use the 6-digit code below to reset your MakeYourLeads account password.';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FAFBFD; padding: 32px 16px; color: #0B132B;">
      <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 32px;">
        <div style="font-size: 18px; font-weight: 800; color: #0B132B; margin-bottom: 16px;">
          MakeYourLeads
        </div>
        <h2 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0; color: #0B132B;">${title}</h2>
        <p style="font-size: 14px; color: #475569; line-height: 1.5; margin: 0 0 24px 0;">
          ${subtitle}
        </p>
        <div style="background: #F1F5F9; border: 1px solid #CBD5E1; border-radius: 6px; padding: 16px; text-align: center; margin-bottom: 24px;">
          <span style="font-family: 'Courier New', monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #2563EB;">
            ${code}
          </span>
        </div>
        <p style="font-size: 12px; color: #64748B; margin: 0;">
          This code expires in <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'MakeYourLeads <makeyourleadsofficial@gmail.com>',
    to,
    subject,
    html,
  });
}
