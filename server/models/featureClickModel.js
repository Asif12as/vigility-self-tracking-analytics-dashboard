const { prisma } = require("../config/prisma");

const REQUIRED_FEATURES = ["date_picker", "filter_age", "chart_bar", "filter_gender"];

function normalizeFeatureName(featureName) {
  if (featureName === "chart_bar_click") return "chart_bar";
  return featureName;
}

function toValidDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function buildPrismaWhere({ startDate, endDate, ageGroup, gender, featureName }) {
  const where = {};

  const start = toValidDate(startDate);
  const end = toValidDate(endDate);
  if (start || end) {
    where.timestamp = {};
    if (start) where.timestamp.gte = start;
    if (end) where.timestamp.lte = end;
  }

  const user = {};
  if (gender) user.gender = gender;
  if (ageGroup === "<18") user.age = { lt: 18 };
  if (ageGroup === "18-40") user.age = { gte: 18, lte: 40 };
  if (ageGroup === ">40") user.age = { gt: 40 };
  if (Object.keys(user).length) where.user = user;

  if (featureName) where.featureName = normalizeFeatureName(featureName);

  return where;
}

async function createFeatureClick({ userId, featureName, timestamp }) {
  const dbUserId = typeof userId === "bigint" ? userId : BigInt(userId);
  const ts = timestamp ? new Date(timestamp) : undefined;
  const normalizedFeatureName = normalizeFeatureName(featureName);

  return prisma.featureClick.create({
    data: {
      userId: dbUserId,
      featureName: normalizedFeatureName,
      ...(ts ? { timestamp: ts } : null),
    },
    select: { id: true },
  });
}

async function getBarChartData({ startDate, endDate, ageGroup, gender }) {
  const where = buildPrismaWhere({ startDate, endDate, ageGroup, gender });

  const rows = await prisma.featureClick.findMany({
    where,
    select: { featureName: true },
  });

  const counts = new Map();
  for (const row of rows) {
    const key = normalizeFeatureName(row.featureName);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return REQUIRED_FEATURES.map((feature_name) => ({
    feature_name,
    count: counts.get(feature_name) || 0,
  }));
}

async function getLineChartData({ startDate, endDate, ageGroup, gender, featureName }) {
  const where = buildPrismaWhere({ startDate, endDate, ageGroup, gender, featureName });

  const rows = await prisma.featureClick.findMany({
    where,
    select: { timestamp: true },
  });

  const counts = new Map();
  for (const row of rows) {
    const dateKey = row.timestamp.toISOString().slice(0, 10);
    counts.set(dateKey, (counts.get(dateKey) || 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));
}

module.exports = { createFeatureClick, getBarChartData, getLineChartData };
