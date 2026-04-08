export function buildCopyPrompt(input) {
  return [
    {
      role: "system",
      content:
        "You are a senior advertising copywriter. Return strict JSON only with keys: headline, body, cta.",
    },
    {
      role: "user",
      content: `Generate ad copy for product: ${input.product}. Tone: ${input.tone}. Platform: ${input.platform}. Body must be <= ${input.word_limit} words. Return JSON only.`,
    },
  ];
}

export function buildSocialPrompt(input) {
  return [
    {
      role: "system",
      content:
        "You are a social media strategist. Return strict JSON only with this shape: {\"captions\":[\"...\",\"...\",\"...\",\"...\",\"...\"]}",
    },
    {
      role: "user",
      content: `Generate 5 caption options for platform: ${input.platform}. Campaign goal: ${input.campaign_goal}. Brand voice: ${input.brand_voice}. Return JSON only.`,
    },
  ];
}

export function buildHashtagPrompt(input) {
  return [
    {
      role: "system",
      content:
        "You are a paid media specialist. Return strict JSON only with this shape: {\"hashtags\":[\"#tag1\",...10 total]}",
    },
    {
      role: "user",
      content: `Generate 10 relevant hashtags for this content: ${input.content}. Industry: ${input.industry}. Return JSON only and include # in each hashtag.`,
    },
  ];
}