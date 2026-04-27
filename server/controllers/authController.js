const { asyncHandler } = require("../utils/asyncHandler");
const { getAuthCookieOptions } = require("../utils/cookie");
const { env } = require("../config/env");
const authService = require("../services/authService");
const userModel = require("../models/userModel");

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);

  res.cookie(env.cookieName, token, getAuthCookieOptions());
  res.status(201).json({ user });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);

  res.cookie(env.cookieName, token, getAuthCookieOptions());
  res.status(200).json({ user });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie(env.cookieName, { path: "/" });
  res.status(200).json({ ok: true });
});

const me = asyncHandler(async (req, res) => {
  const userId = req.auth.userId;
  const user = await userModel.findUserById(userId);
  if (!user) {
    res.clearCookie(env.cookieName, { path: "/" });
    return res.status(401).json({ message: "Unauthorized" });
  }
  return res.status(200).json({ user });
});

module.exports = { register, login, logout, me };
