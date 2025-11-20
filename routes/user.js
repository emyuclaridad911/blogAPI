const express = require("express");
const userController = require("../controller/user");

const auth = require("../auth");
const { verify, verifyAdmin, errorHandler } = auth;

const router = express.Router();

// Register
router.post("/register", userController.register);

// Login
router.post("/login", userController.login);

// details
router.get("/details", verify, userController.getUserDetails)

module.exports = router;
