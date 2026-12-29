const SLACK_POST_MESSAGE_URL = "https://slack.com/api/chat.postMessage";
const REQUEST_TIMEOUT_MS = 10_000;

/** Escapes the characters Slack treats as control characters in message text. */
export function escapeSlackText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Posts a message to a Slack channel. Requires SLACK_BOT_TOKEN to be set to a
 * bot token with the `chat:write` scope, and the bot to be in the channel.
 */
export async function sendSlackMessage(
  channel: string,
  text: string
): Promise<void> {
  const token = process.env.SLACK_BOT_TOKEN;
  if (!token) {
    throw new Error("SLACK_BOT_TOKEN environment variable is not set");
  }

  const response = await fetch(SLACK_POST_MESSAGE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({ channel, text }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Slack request failed with HTTP ${response.status}`);
  }

  // Slack reports most failures as HTTP 200 with `ok: false`
  const result = (await response.json()) as { ok: boolean; error?: string };
  if (!result.ok) {
    throw new Error(`Slack API error: ${result.error ?? "unknown"}`);
  }
}
