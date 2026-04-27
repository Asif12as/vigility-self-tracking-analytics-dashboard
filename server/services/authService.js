const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { env } = require("../config/env");
const userModel = require("../models/userModel");

async function register({ username, password, age, gender }) {
  const existing = await userModel.findUserByUsername(username);
  if (existing) {
    const err = new Error("Username already exists");
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await userModel.createUser({ username, passwordHash, age, gender });
  const token = signToken({ userId: user.id });

  return { user, token };
}

async function login({ username, password }) {
  const userWithPassword = await userModel.findUserByUsername(username);
  if (!userWithPassword) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  const ok = await bcrypt.compare(password, userWithPassword.password);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.statusCode = 401;
    throw err;
  }

  const user = {
    id: userWithPassword.id,
    username: userWithPassword.username,
    age: userWithPassword.age,
    gender: userWithPassword.gender,
  };

  const token = signToken({ userId: user.id });
  return { user, token };
}

function signToken({ userId }) {
  return jwt.sign({}, env.jwtSecret, {
    subject: String(userId),
    expiresIn: env.jwtExpiresIn,
  });
}

module.exports = { register, login, signToken };
