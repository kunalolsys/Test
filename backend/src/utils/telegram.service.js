import axios from "axios";
import { env } from "../config/env.js";
import logger from "./logger.js";
export async function sendTelegram(text) {
  if (
    env.TELEGRAM_ENABLED !== "true" ||
    !env.TELEGRAM_BOT_TOKEN ||
    !env.TELEGRAM_CHAT_ID
  )
    return { skipped: true };
  try {
    return await axios.post(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      { chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true },
      { timeout: 8000 },
    );
  } catch (err) {
    logger.error({ err }, "Telegram delivery failed");
    throw err;
  }
}
