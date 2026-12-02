import nodemailer from 'nodemailer';

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass || user === 'your_email@gmail.com') {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

export const sendResetPasswordEmail = async (
  toEmail: string,
  fullName: string,
  resetToken: string
): Promise<void> => {
  const transporter = createTransporter();

  if (!transporter) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(
        `[Mailer Fallback] Reset password code for ${toEmail}: ${resetToken}`
      );
    }
    return;
  }

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  await transporter.sendMail({
    from: `"HUST-Food" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'HUST-Food - Khôi phục mật khẩu tài khoản',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto;">
        <h2>Xin chào ${fullName},</h2>
        <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản <strong>HUST-Food</strong>.</p>
        <p>Mã xác thực (OTP) của bạn là:</p>
        <div style="font-size: 24px; font-weight: bold; letter-spacing: 4px; padding: 12px 16px; background: #f3f4f6; border-radius: 8px; display: inline-block;">
          ${resetToken}
        </div>
        <p>Hoặc truy cập đường dẫn sau để đặt lại mật khẩu (hiệu lực 15 phút):</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.</p>
      </div>
    `,
  });
};
