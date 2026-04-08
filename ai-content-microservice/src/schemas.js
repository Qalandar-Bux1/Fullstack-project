import { z } from "zod";

export const generateCopySchema = z.object({
  product: z.string().min(2),
  tone: z.string().min(2),
  platform: z.string().min(2),
  word_limit: z.number().int().min(15).max(500),
});

export const generateSocialSchema = z.object({
  platform: z.string().min(2),
  campaign_goal: z.string().min(2),
  brand_voice: z.string().min(2),
});

export const generateHashtagsSchema = z.object({
  content: z.string().min(5),
  industry: z.string().min(2),
});

export function parseSchema(schema, body) {
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    const error = new Error("Validation failed");
    error.status = 400;
    error.details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    throw error;
  }

  return parsed.data;
}