const { env } = require("../config/env");

function getAuthCookieOptions() {
  const isProd = env.nodeEnv === "production";

  return {
    httpOnly: true,
    secure: env.cookieSecure || isProd,
    sameSite: "lax",
    path: "/",
  };
}

module.exports = { getAuthCookieOptions };
