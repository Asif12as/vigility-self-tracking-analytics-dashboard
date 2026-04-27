const featureClickModel = require("../models/featureClickModel");

async function trackFeature({ userId, featureName }) {
  return featureClickModel.createFeatureClick({ userId, featureName });
}

module.exports = { trackFeature };
