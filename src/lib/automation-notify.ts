/**
 * Notification helpers for the AI SEO automation pipeline. Currently supports
 * posting a short failure summary to a Slack Incoming Webhook. The webhook
 * URL is configured per-environment by the admin via /admin/settings.
 *
 * Notifications are best-effort: we never block or fail the automation run
 * when the webhook is missing or transiently unavailable. All errors are
 * logged to the server console so an operator can still see them.
 */
import type { AutomationRunSummary } from "@/lib/ai-automation";

const SLACK_TIMEOUT_MS = 5_000;

export type NotifyOptions = {
  webhookUrl: string;
  run: AutomationRunSummary;
  /** Override the visible site label (defaults to CalculatorMap). */
  brand?: string;
};

function isValidSlackUrl(value: string): boolean {
  if (typeof value !== "string") {
    return false;
  }
  if (value.length > 2048) {
    return false;
  }
  if (!/^https:\/\/hooks\.slack\.com\//.test(value) && !/^https:\/\/[a-z0-9-]+\.slack\.com\//i.test(value)) {
    return false;
  }
  return true;
}

function pickStatusEmoji(status: string): string {
  switch (status) {
    case "failed":
      return ":rotating_light:";
    case "partial_failure":
      return ":warning:";
    case "completed":
      return ":white_check_mark:";
    case "idle":
      return ":zzz:";
    case "disabled":
      return ":no_entry_sign:";
    default:
      return ":information_source:";
  }
}

function summarizeFailures(failures: Array<{ slug: string; error: string }>, max = 5): string {
  if (failures.length === 0) {
    return "_No specific calculator failures._";
  }
  const lines = failures.slice(0, max).map((failure) => `• \`${failure.slug}\`: ${failure.error}`);
  if (failures.length > max) {
    lines.push(`…and ${failures.length - max} more.`);
  }
  return lines.join("\n");
}

function buildSlackPayload({ run, brand }: { run: AutomationRunSummary; brand: string }): Record<string, unknown> {
  const headline = `${pickStatusEmoji(run.status)} ${brand} AI SEO automation: ${run.status}`;
  const details = [
    `*Status:* ${run.status}`,
    `*Trigger:* ${run.triggerSource}`,
    `*Selected:* ${run.selectedCount}`,
    `*Processed:* ${run.processedCount}`,
    `*Success:* ${run.successCount}`,
    `*Failure:* ${run.failureCount}`,
    `*Started:* ${run.startedAt}`,
    `*Finished:* ${run.finishedAt}`
  ].join("\n");

  return {
    text: headline,
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: headline, emoji: true }
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: details }
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: `*Failures*\n${summarizeFailures(run.failures)}` }
      }
    ]
  };
}

async function postJson(url: string, payload: Record<string, unknown>, fetchImpl: typeof fetch) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SLACK_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function notifyAutomationFailure(options: NotifyOptions, fetchImpl: typeof fetch = fetch) {
  const { webhookUrl, run, brand = "CalculatorMap" } = options;

  if (!webhookUrl || !isValidSlackUrl(webhookUrl)) {
    return { delivered: false as const, reason: "missing_or_invalid_webhook" as const };
  }

  if (run.failureCount === 0 && run.status !== "failed") {
    return { delivered: false as const, reason: "no_failures" as const };
  }

  const payload = buildSlackPayload({ run, brand });

  try {
    const response = await postJson(webhookUrl, payload, fetchImpl);
    if (!response.ok) {
      return {
        delivered: false as const,
        reason: "http_error" as const,
        status: response.status
      };
    }
    return { delivered: true as const };
  } catch (error) {
    return {
      delivered: false as const,
      reason: "network_error" as const,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Build a one-line status text suitable for logging in cron / run-summary
 * output. Not user-facing.
 */
export function summarizeNotifyResult(result: { delivered: boolean; reason?: string; status?: number; error?: string }): string {
  if (result.delivered) {
    return "slack:delivered";
  }
  return `slack:skipped:${result.reason ?? "unknown"}${result.status ? `:${result.status}` : ""}${result.error ? `:${result.error}` : ""}`;
}

export const __test__ = { isValidSlackUrl, buildSlackPayload, summarizeFailures };
