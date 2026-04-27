const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const { env } = require("./config/env");
const { errorHandler } = require("./middlewares/errorHandler");
const { notFoundHandler } = require("./middlewares/notFoundHandler");
const apiRoutes = require("./routes");

function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("json replacer", (key, value) => (typeof value === "bigint" ? value.toString() : value));

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get("/health", (req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use("/api", apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
