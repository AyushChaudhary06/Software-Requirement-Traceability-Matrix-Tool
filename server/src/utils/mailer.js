import nodemailer from "nodemailer";

function getTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
}

export async function sendPasswordResetOtp({ to, name, otp }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER || "TraceGrid <no-reply@tracegrid.local>";
  const subject = "TraceGrid password reset OTP";
  const text = `Hello ${name}, your TraceGrid password reset OTP is ${otp}. It expires in 10 minutes.`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#172033">
      <h2>TraceGrid password reset</h2>
      <p>Hello ${name},</p>
      <p>Your one-time password is:</p>
      <p style="font-size:28px;font-weight:800;letter-spacing:4px">${otp}</p>
      <p>This OTP expires in 10 minutes. If you did not request it, ignore this email.</p>
    </div>
  `;

  const transport = getTransport();
  if (!transport) {
    console.log(`[DEV OTP] ${to}: ${otp}`);
    return { sent: false, devFallback: true };
  }

  await transport.sendMail({ from, to, subject, text, html });
  return { sent: true, devFallback: false };
}
