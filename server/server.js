const { createApp } = require("./app");
const { env, assertRequiredEnv } = require("./config/env");
const { prisma } = require("./config/prisma");

(async () => {
  assertRequiredEnv();
  await prisma.$connect();

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  let isShuttingDown = false;
  const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    try {
      await new Promise((resolve) => server.close(resolve));
    } finally {
      await prisma.$disconnect();
    }

    process.exit(signal === "SIGTERM" ? 0 : 0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
