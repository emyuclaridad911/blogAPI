const jwt = require("jsonwebtoken");
require('dotenv').config();

/**
 * Create JWT access token
 * @param {Object} user - Mongoose user document
 */
module.exports.createAccessToken = (user) => {
  const data = {
    id: user._id,
    email: user.email,
    username: user.username, // added username
    isAdmin: user.isAdmin
  };
  return jwt.sign(data, process.env.JWT_SECRET_KEY, { expiresIn: "1d" });
};

/**
 * Verify JWT token middleware
 */
module.exports.verify = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ auth: "Failed. No Token" });
  }

  // Accepts either "Bearer <token>" or "<token>"
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

  jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decodedToken) => {
    if (err) {
      return res.status(403).json({ auth: "Failed", message: err.message });
    }

    req.user = decodedToken; // Contains id, email, username, isAdmin
    next();
  });
};

/**
 * Verify Admin middleware
 */
module.exports.verifyAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    return res.status(403).json({ auth: "Failed", message: "Action Forbidden" });
  }
};

/**
 * Error handling middleware
 */
module.exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  const statusCode = err.status || 500;
  const errorMessage = err.message || "An error occurred";

  res.status(statusCode).json({
    error: {
      message: errorMessage,
      errorCode: err.code || "SERVER_ERROR",
      details: err.details || null
    }
  });
};
