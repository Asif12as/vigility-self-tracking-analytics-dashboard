const featureClickModel = require("../models/featureClickModel");

async function getAnalytics({ startDate, endDate, ageGroup, gender, featureName }) {
  const [barChart, lineChart] = await Promise.all([
    featureClickModel.getBarChartData({ startDate, endDate, ageGroup, gender }),
    featureClickModel.getLineChartData({
      startDate,
      endDate,
      ageGroup,
      gender,
      featureName,
    }),
  ]);

  return { barChart, lineChart };
}

module.exports = { getAnalytics };
