import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import logger from "./logger.js";
let transporter;
function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_FROM_EMAIL) return null;
  if (!transporter)
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === "true",
      auth: env.SMTP_USER
        ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
        : undefined,
    });
  return transporter;
}
export async function sendEmail({ to, subject, text, html }) {
  const mailer = getTransporter();
  if (!mailer) {
    logger.warn({ to, subject }, "SMTP not configured; email skipped");
    return { skipped: true };
  }
  try {
    return await mailer.sendMail({
      from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    logger.error({ err, to, subject }, "Email delivery failed");
    throw err;
  }
}
