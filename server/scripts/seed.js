require("dotenv").config();

const bcrypt = require("bcrypt");
const { prisma } = require("../config/prisma");

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomDateWithinDays(daysBack) {
  const now = Date.now();
  const offsetMs = randomInt(0, daysBack * 24 * 60 * 60) * 1000;
  return new Date(now - offsetMs);
}

async function seed() {
  if (!process.env.DATABASE_URL && !process.env.SUPABASE_DATABASE_URL) {
    throw new Error("Missing DATABASE_URL");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("Missing JWT_SECRET");
  }

  const genders = ["Male", "Female", "Other"];
  const featureNames = [
    "date_picker",
    "filter_age",
    "filter_gender",
    "chart_bar",
    "dashboard_view",
  ];

  try {
    await prisma.featureClick.deleteMany();
    await prisma.user.deleteMany();

    const userCount = 15;
    const users = [];

    for (let i = 1; i <= userCount; i += 1) {
      const username = `user${i}`;
      const passwordHash = await bcrypt.hash("Password123!", 12);
      const age = randomInt(13, 65);
      const gender = randomChoice(genders);

      const user = await prisma.user.create({
        data: { username, password: passwordHash, age, gender },
        select: { id: true, username: true, age: true, gender: true },
      });

      users.push(user);
    }

    const clickCount = 220;
    const clicks = [];

    for (let i = 0; i < clickCount; i += 1) {
      const user = randomChoice(users);
      const featureName = randomChoice(featureNames);
      const timestamp = randomDateWithinDays(21);

      clicks.push({
        userId: user.id,
        featureName,
        timestamp,
      });
    }

    await prisma.featureClick.createMany({ data: clicks });

    const [usersCount, clicksCount] = await Promise.all([
      prisma.user.count(),
      prisma.featureClick.count(),
    ]);

    console.log("Seed complete:", { users: usersCount, feature_clicks: clicksCount });
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
