const { env } = require("../config/env");

function getAuthCookieOptions() {
  const isProd = env.nodeEnv === "production";

  return {
    httpOnly: true,
    secure: isProd ? true : env.cookieSecure,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };
}

module.exports = { getAuthCookieOptions };
