const { asyncHandler } = require("../utils/asyncHandler");
const trackService = require("../services/trackService");

const track = asyncHandler(async (req, res) => {
  const userId = req.auth.userId;
  const { feature_name: featureName } = req.body;

  await trackService.trackFeature({ userId, featureName });
  res.status(201).json({ ok: true });
});

module.exports = { track };
