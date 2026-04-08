import dotenv from "dotenv";

dotenv.config();

const required = ["OPENAI_API_KEY"];

const missing = required.filter((key) => !process.env[key]);

export const config = {
  port: Number(process.env.PORT || 4100),
  nodeEnv: process.env.NODE_ENV || "development",
  openAiApiKey: process.env.OPENAI_API_KEY || "",
  openAiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  openAiBaseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  hasAllRequiredEnv: missing.length === 0,
  missingRequiredEnv: missing,
};