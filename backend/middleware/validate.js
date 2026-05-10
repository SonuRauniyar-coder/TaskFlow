const { validationResult } = require('express-validator');

/**
 * Middleware to check express-validator results
 * and return formatted errors.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((err) => err.msg);
    return res.status(400).json({ message: messages[0], errors: messages });
  }
  next();
};

module.exports = validate;
