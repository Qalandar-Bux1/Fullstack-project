const OPENAI_URL = "https://api.openai.com/v1/responses";

function cleanJsonFence(text) {
  return text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
}

function extractJson(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) {
    return trimmed;
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function toFallbackDirection(payload) {
  const objectiveLabel = payload.objective[0].toUpperCase() + payload.objective.slice(1);
  const primaryAudience = payload.targetAudience.split(".")[0] || payload.targetAudience;
  const budget = Number(payload.budget || 0);

  return {
    campaignTitle: `${payload.clientName} ${objectiveLabel} Sprint`,
    headlines: [
      `Meet ${payload.clientName}: Built for ${payload.industry}`,
      `${objectiveLabel} Starts Here for ${primaryAudience}`,
      `Make Every Dollar Count with ${payload.clientName}`,
    ],
    toneOfVoiceGuide: `Use a ${payload.tone.toLowerCase()} tone with clear value framing. Keep copy concise, energetic, and audience-specific.`,
    channels: [
      {
        channel: "Meta Ads",
        allocationPercent: 35,
        rationale: "High-reach visuals and lookalike audience expansion.",
      },
      {
        channel: "Google Search",
        allocationPercent: 30,
        rationale: "Capture high-intent traffic for measurable outcomes.",
      },
      {
        channel: "YouTube",
        allocationPercent: 20,
        rationale: "Story-led awareness with strong completion rates.",
      },
      {
        channel: "Display Retargeting",
        allocationPercent: 15,
        rationale: "Nurture consideration and improve conversion efficiency.",
      },
    ],
    keyVisualDirection: `Hero concept: a high-contrast ${payload.imageryStyle.toLowerCase()} scene featuring the target audience in a decisive moment, accented with ${payload.colorDirection.toLowerCase()} to signal confidence and modernity. Ensure visuals respect do's (${payload.dos}) and avoid don'ts (${payload.donts}). Estimated working budget: $${budget.toLocaleString("en-US")}.`,
  };
}

export async function generateCreativeDirection(payload) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    return toFallbackDirection(payload);
  }

  const schemaInstruction = `You are an advertising creative strategy assistant. Return only valid JSON using this exact shape:
{
  "campaignTitle": "string",
  "headlines": ["string", "string", "string"],
  "toneOfVoiceGuide": "string",
  "channels": [
    { "channel": "string", "allocationPercent": number, "rationale": "string" }
  ],
  "keyVisualDirection": "string"
}
Rules:
- headlines must contain exactly 3 options.
- channels must total about 100 allocationPercent.
- Keep guidance practical for paid media execution.`;

  const response = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: schemaInstruction },
        {
          role: "user",
          content: `Create a creative direction document from this campaign brief:\n${JSON.stringify(
            payload,
            null,
            2
          )}`,
        },
      ],
      temperature: 0.6,
    }),
  });

  if (!response.ok) {
    throw new Error("AI request failed. Check API key and quota.");
  }

  const raw = await response.json();
  const outputText = raw.output_text || raw.output?.[0]?.content?.[0]?.text || "";
  const normalized = cleanJsonFence(outputText);
  const jsonText = extractJson(normalized);

  try {
    return JSON.parse(jsonText);
  } catch {
    throw new Error("Could not parse AI response into structured JSON.");
  }
}
