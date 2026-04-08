import { randomUUID } from "crypto";

export function createRequestContext(req, res, next) {
  const incomingId = req.headers["x-request-id"];
  const requestId = incomingId || randomUUID();

  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  const start = process.hrtime.bigint();

  log("request.start", {
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip,
  });

  res.on("finish", () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;

    log("request.end", {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    });
  });

  next();
}

export function log(event, payload = {}) {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      event,
      ...payload,
    })
  );
}