import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (_client) return _client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY env var. Set it on Vercel.");
  }
  _client = new Anthropic({ apiKey });
  return _client;
}

// Claude Sonnet 4.6 — current generation, strong reasoning, ~$3/$15 per Mtok.
export const MODEL = "claude-sonnet-4-6";
