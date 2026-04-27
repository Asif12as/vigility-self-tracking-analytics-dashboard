function errorHandler(err, req, res, next) {
  const status = Number(err.statusCode || err.status || 500);
  const message =
    status >= 500
      ? "Internal server error"
      : err.message || "Something went wrong";

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(status).json({ message });
}

module.exports = { errorHandler };
