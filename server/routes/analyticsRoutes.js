const express = require("express");
const Joi = require("joi");

const analyticsController = require("../controllers/analyticsController");
const { authRequired } = require("../middlewares/authRequired");
const { validate } = require("../middlewares/validate");

const router = express.Router();

const analyticsQuerySchema = Joi.object({
  startDate: Joi.date().iso().empty("").optional(),
  endDate: Joi.date().iso().empty("").optional(),
  ageGroup: Joi.string().valid("<18", "18-40", ">40").empty("").optional(),
  gender: Joi.string().valid("Male", "Female", "Other").empty("").optional(),
  featureName: Joi.string().min(1).max(64).empty("").optional(),
});

router.get(
  "/",
  authRequired,
  validate({ query: analyticsQuerySchema }),
  analyticsController.getAnalytics,
);

module.exports = router;
