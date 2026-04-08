import { config } from "./config.js";

function extractJsonObject(text) {
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");

  if (first === -1 || last === -1 || last <= first) {
    throw new Error("Model output does not contain a JSON object");
  }

  const raw = text.slice(first, last + 1);
  return JSON.parse(raw);
}

export async function completeChat(messages, requestId) {
  const response = await fetch(`${config.openAiBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.openAiApiKey}`,
      "x-request-id": requestId,
    },
    body: JSON.stringify({
      model: config.openAiModel,
      messages,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LLM request failed (${response.status}): ${text}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || "";
}

export async function streamChat(messages, requestId, onChunk) {
  const response = await fetch(`${config.openAiBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.openAiApiKey}`,
      "x-request-id": requestId,
    },
    body: JSON.stringify({
      model: config.openAiModel,
      messages,
      temperature: 0.8,
      stream: true,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LLM stream request failed (${response.status}): ${text}`);
  }

  const decoder = new TextDecoder();
  let buffer = "";

  for await (const chunk of response.body) {
    buffer += decoder.decode(chunk, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;

      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;

      try {
        const parsed = JSON.parse(payload);
        const token = parsed?.choices?.[0]?.delta?.content;
        if (token) onChunk(token);
      } catch {
        // Ignore malformed chunks to keep stream resilient.
      }
    }
  }
}

export function parseCopyResponse(text) {
  const data = extractJsonObject(text);

  return {
    headline: String(data.headline || "").trim(),
    body: String(data.body || "").trim(),
    cta: String(data.cta || "").trim(),
  };
}

export function parseSocialResponse(text) {
  const data = extractJsonObject(text);
  const captions = Array.isArray(data.captions) ? data.captions : [];

  if (captions.length < 5) {
    throw new Error("Model returned fewer than 5 caption options");
  }

  return captions.slice(0, 5).map((item) => String(item).trim());
}

export function parseHashtagsResponse(text) {
  const data = extractJsonObject(text);
  const hashtags = Array.isArray(data.hashtags) ? data.hashtags : [];

  if (hashtags.length < 10) {
    throw new Error("Model returned fewer than 10 hashtags");
  }

  return hashtags.slice(0, 10).map((item) => String(item).trim());
}