function validate({ body, query } = {}) {
  return function validateMiddleware(req, res, next) {
    if (body) {
      const { error, value } = body.validate(req.body, { abortEarly: false });
      if (error) {
        return res.status(400).json({
          message: "Validation error",
          details: error.details.map((d) => d.message),
        });
      }
      req.body = value;
    }

    if (query) {
      const { error, value } = query.validate(req.query, { abortEarly: false });
      if (error) {
        return res.status(400).json({
          message: "Validation error",
          details: error.details.map((d) => d.message),
        });
      }
      req.query = value;
    }

    return next();
  };
}

module.exports = { validate };
