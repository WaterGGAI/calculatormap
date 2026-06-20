/**
 * Strict Slack Incoming Webhook URL validator.
 *
 * The validator is intentionally strict: it only accepts URLs that match
 * the canonical Slack webhook shape `https://hooks.slack.com/services/TXXX/BXXX/<secret>`.
 * This is to prevent an admin from accidentally pasting a typo or a
 * non-Slack URL into the admin UI and having us POST to it.
 */
const SLACK_WEBHOOK_RE = /^https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{6,}\/B[A-Z0-9]{6,}\/[A-Za-z0-9]{16,}$/;

export type SlackValidationReason = "missing" | "wrong_scheme" | "wrong_host" | "wrong_shape" | "too_long";

export type SlackValidationResult =
  | { valid: true; url: string }
  | { valid: false; reason: SlackValidationReason };

const MAX_SLACK_URL_LENGTH = 512;

export function validateSlackWebhookUrl(value: unknown): SlackValidationResult {
  if (typeof value !== "string") {
    return { valid: false, reason: "missing" };
  }
  const url = value.trim();
  if (url.length === 0) {
    return { valid: false, reason: "missing" };
  }
  if (url.length > MAX_SLACK_URL_LENGTH) {
    return { valid: false, reason: "too_long" };
  }
  if (!url.startsWith("https://")) {
    return { valid: false, reason: "wrong_scheme" };
  }
  if (!url.startsWith("https://hooks.slack.com/")) {
    return { valid: false, reason: "wrong_host" };
  }
  if (!SLACK_WEBHOOK_RE.test(url)) {
    return { valid: false, reason: "wrong_shape" };
  }
  return { valid: true, url };
}

export function slackValidationError(reason: SlackValidationReason): string {
  switch (reason) {
    case "missing":
      return "尚未設定 Slack Webhook URL。";
    case "wrong_scheme":
      return "Slack Webhook URL 必須使用 https:// 開頭。";
    case "wrong_host":
      return "Slack Webhook URL 格式不正確，請貼上 https://hooks.slack.com/services/ 開頭的網址。";
    case "wrong_shape":
      return "Slack Webhook URL 格式不正確，應為 https://hooks.slack.com/services/TXXXX/BXXXX/<secret>。";
    case "too_long":
      return "Slack Webhook URL 太長了。";
    default:
      return "Slack Webhook URL 不正確。";
  }
}
