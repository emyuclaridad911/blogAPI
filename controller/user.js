const User = require("../model/User");
const bcrypt = require("bcryptjs");
const { createAccessToken, errorHandler } = require("../auth"); // <-- updated import

// Register new user
module.exports.register = async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword
    });

    return res.status(201).json({ message: "Registered successfully", user: newUser });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error });
  }
};

// Login user
module.exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    // ✅ Use createAccessToken from auth.js
    const token = createAccessToken(user);

    return res.status(200).json({
      access: token
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error });
  }
};

// Get user details
module.exports.getUserDetails = (req, res) => {
  User.findById(req.user.id)
    .then(user => {
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      user.password = ""; // remove password from response
      return res.status(200).json(user);
    })
    .catch(err => errorHandler(err, req, res));
};
