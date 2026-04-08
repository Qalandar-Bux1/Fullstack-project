import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import {
  completeChat,
  parseCopyResponse,
  parseHashtagsResponse,
  parseSocialResponse,
  streamChat,
} from "./llmClient.js";
import { createRequestContext, log } from "./logger.js";
import {
  generateCopySchema,
  generateHashtagsSchema,
  generateSocialSchema,
  parseSchema,
} from "./schemas.js";
import { buildCopyPrompt, buildHashtagPrompt, buildSocialPrompt } from "./prompts.js";

const app = express();

function ensureModelReady(req) {
  if (!config.hasAllRequiredEnv) {
    const error = new Error(
      `Service not ready. Missing environment variables: ${config.missingRequiredEnv.join(", ")}`
    );
    error.status = 503;
    throw error;
  }
}

app.use(helmet());
app.use(
  cors({
    origin: config.allowedOrigins,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-request-id"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(createRequestContext);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ai-content-microservice",
    model: config.openAiModel,
    envReady: config.hasAllRequiredEnv,
    missingEnv: config.missingRequiredEnv,
    requestId: req.requestId,
  });
});

app.post("/generate/copy", async (req, res, next) => {
  try {
    ensureModelReady(req);
    const body = parseSchema(generateCopySchema, req.body);
    const messages = buildCopyPrompt(body);
    const wantsStream = req.headers.accept?.includes("text/event-stream") || req.query.stream === "true";

    if (wantsStream) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const chunks = [];
      await streamChat(messages, req.requestId, (chunk) => {
        chunks.push(chunk);
        res.write(`event: token\\n`);
        res.write(`data: ${JSON.stringify({ chunk, requestId: req.requestId })}\\n\\n`);
      });

      const finalText = chunks.join("");
      const parsed = parseCopyResponse(finalText);

      res.write(`event: done\\n`);
      res.write(`data: ${JSON.stringify({ ...parsed, requestId: req.requestId })}\\n\\n`);
      res.end();
      return;
    }

    const text = await completeChat(messages, req.requestId);
    const parsed = parseCopyResponse(text);

    res.json({
      ...parsed,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/generate/social", async (req, res, next) => {
  try {
    ensureModelReady(req);
    const body = parseSchema(generateSocialSchema, req.body);
    const messages = buildSocialPrompt(body);
    const text = await completeChat(messages, req.requestId);
    const captions = parseSocialResponse(text);

    res.json({
      captions,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/generate/hashtags", async (req, res, next) => {
  try {
    ensureModelReady(req);
    const body = parseSchema(generateHashtagsSchema, req.body);
    const messages = buildHashtagPrompt(body);
    const text = await completeChat(messages, req.requestId);
    const hashtags = parseHashtagsResponse(text);

    res.json({
      hashtags,
      requestId: req.requestId,
    });
  } catch (error) {
    next(error);
  }
});

app.use((err, req, res, next) => {
  log("request.error", {
    requestId: req.requestId,
    message: err.message,
  });

  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error",
    details: err.details || null,
    requestId: req.requestId,
  });
});

app.listen(config.port, () => {
  log("service.started", {
    port: config.port,
    model: config.openAiModel,
    envReady: config.hasAllRequiredEnv,
  });
});