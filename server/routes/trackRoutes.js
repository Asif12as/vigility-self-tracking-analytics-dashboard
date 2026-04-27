const express = require("express");
const Joi = require("joi");

const trackController = require("../controllers/trackController");
const { authRequired } = require("../middlewares/authRequired");
const { validate } = require("../middlewares/validate");

const router = express.Router();

const trackSchema = Joi.object({
  feature_name: Joi.string().min(1).max(64).required(),
});

router.post("/", authRequired, validate({ body: trackSchema }), trackController.track);

module.exports = router;
