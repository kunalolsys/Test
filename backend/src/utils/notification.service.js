import { sendEmail } from "./email.service.js";
import { sendTelegram } from "./telegram.service.js";
import NotificationLog from "../models/NotificationLog.model.js";
import logger from "./logger.js";
export async function notify({ event, subject, message, emailTo = [] }) {
  const tasks = [];
  for (const to of emailTo.filter(Boolean))
    tasks.push(
      sendEmail({
        to,
        subject,
        text: message,
        html: `<p>${String(message).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}</p>`,
      })
        .then(() => ({ channel: "email", recipient: to, status: "sent" }))
        .catch((err) => ({
          channel: "email",
          recipient: to,
          status: "failed",
          error: err.message,
        })),
    );
  tasks.push(
    sendTelegram(`${event}: ${message}`)
      .then(() => ({ channel: "telegram", status: "sent" }))
      .catch((err) => ({
        channel: "telegram",
        status: "failed",
        error: err.message,
      })),
  );
  const results = await Promise.all(tasks);
  await NotificationLog.insertMany(
    results.map((r) => ({ event, ...r })),
    { ordered: false },
  ).catch((err) => logger.warn({ err }, "Notification log write failed"));
  return results;
}
