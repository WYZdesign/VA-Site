import nodemailer, { Transporter } from "nodemailer";
import { getConnection } from "./connections";

let transporterCache: Transporter | null = null;

async function getTransporter(): Promise<Transporter | null> {
  if (transporterCache) return transporterCache;

  const conn = await getConnection("gmail");
  if (!conn || conn.status !== "connected") {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (user && pass) {
      transporterCache = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user, pass },
      });
      return transporterCache;
    }
    return null;
  }

  const cfg = conn.config as { email: string; app_password: string; from_name?: string };
  if (!cfg?.email || !cfg.app_password) return null;

  transporterCache = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: cfg.email, pass: cfg.app_password },
  });
  return transporterCache;
}

export async function sendMail({
  to,
  subject,
  html,
  text,
  fromName,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  fromName?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const transporter = await getTransporter();
  if (!transporter) {
    return { ok: false, error: "No mail transporter configured." };
  }

  const fromAddr = process.env.RESEND_FROM || process.env.GMAIL_USER || "onboarding@resend.dev";
  const fromHeader = fromName ? `${fromName} <${fromAddr}>` : fromAddr;

  try {
    await transporter.sendMail({
      from: fromHeader,
      to,
      subject,
      html,
      text,
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export async function sendTestEmail(userEmail: string, fromName?: string): Promise<{ ok: boolean; error?: string }> {
  return sendMail({
    to: userEmail,
    subject: "Test email from Vermont Avenue Records",
    text: "This is a test email from the Vermont Avenue Records admin desk.",
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#1f3d2b">Test email</h2>
        <p>This is a test email from the Vermont Avenue Records admin desk.</p>
        <p style="color:#6f6a60;font-size:13px">If you received this, the Gmail SMTP connection is working.</p>
      </div>
    `,
    fromName,
  });
}