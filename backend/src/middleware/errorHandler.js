export function notFoundHandler(req, res) {
  res.status(404).json({
    message: "Route not found",
    path: req.originalUrl,
  });
}

export function errorHandler(error, req, res, next) {
  const status = error.status || 500;
  const payload = {
    message: error.message || "Internal server error",
  };

  if (error.details) {
    payload.errors = error.details;
  }

  if (process.env.NODE_ENV !== "production" && error.stack) {
    payload.stack = error.stack;
  }

  res.status(status).json(payload);
}
