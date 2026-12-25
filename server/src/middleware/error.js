export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
}

export function errorHandler(error, _req, res, _next) {
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(error.errors)[0].message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "An account with that email already exists" });
  }
  res.status(error.status || 500).json({ message: error.message || "Server error" });
}
