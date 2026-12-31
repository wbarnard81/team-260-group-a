const jwt = require("jsonwebtoken");

// Lets the request through only with a valid login token.
module.exports = function (req, res, next) {
  try {
    req.user = jwt.verify(req.header("auth-token"), process.env.TOKEN_SECRET);
  } catch {
    return res.status(401).json({ message: "Please log in first." });
  }
  next();
};
