const { asyncHandler } = require("../utils/asyncHandler");
const analyticsService = require("../services/analyticsService");

const getAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, ageGroup, gender, featureName } = req.query;

  const data = await analyticsService.getAnalytics({
    startDate,
    endDate,
    ageGroup,
    gender,
    featureName,
  });

  res.status(200).json(data);
});

module.exports = { getAnalytics };
