const { prisma } = require("../config/prisma");

async function createUser({ username, passwordHash, age, gender }) {
  return prisma.user.create({
    data: { username, password: passwordHash, age, gender },
    select: { id: true, username: true, age: true, gender: true },
  });
}

async function findUserByUsername(username) {
  return prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, password: true, age: true, gender: true },
  });
}

async function findUserById(id) {
  const userId = typeof id === "bigint" ? id : BigInt(id);
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, age: true, gender: true },
  });
}

module.exports = { createUser, findUserByUsername, findUserById };
