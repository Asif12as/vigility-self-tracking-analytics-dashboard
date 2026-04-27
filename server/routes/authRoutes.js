const express = require("express");
const Joi = require("joi");

const authController = require("../controllers/authController");
const { authRequired } = require("../middlewares/authRequired");
const { validate } = require("../middlewares/validate");

const router = express.Router();

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(32).required(),
  password: Joi.string().min(6).max(128).required(),
  age: Joi.number().integer().min(1).max(120).required(),
  gender: Joi.string().valid("Male", "Female", "Other").required(),
});

const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

router.post("/register", validate({ body: registerSchema }), authController.register);
router.post("/login", validate({ body: loginSchema }), authController.login);
router.post("/logout", authController.logout);
router.get("/me", authRequired, authController.me);

module.exports = router;
