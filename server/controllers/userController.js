const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");
const {
  sendverificationEmail,
} = require("../services/sendermail");

// =======================
// Register User
// =======================
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone_number } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, Email and Password are required.",
      });
    }

    const db = getDB();
    const normalizedEmail = email.toLowerCase();

    const existingUser = await db.collection("users").findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.collection("users").insertOne({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone_number: phone_number || "",
      role: role || "user",
      isVerified: false,
      refresh_token: null,
      createdAt: new Date(),
    });

    const token = jwt.sign(
      {
        userId: result.insertedId.toString(),
        email: normalizedEmail,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    await sendverificationEmail(normalizedEmail, name, token);

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =======================
// Generate Access Token
// =======================
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

// =======================
// Generate Refresh Token
// =======================
const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

// =======================
// Login
// =======================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const db = getDB();

    const user = await db.collection("users").findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Email.",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid Password.",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          refresh_token: refreshToken,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =======================
// Refresh Token
// =======================
const refreshUserToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh Token Required.",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET
    );

    const db = getDB();

    const user = await db.collection("users").findOne({
      email: decoded.email,
      refresh_token: refreshToken,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid Refresh Token.",
      });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    await db.collection("users").updateOne(
      { _id: user._id },
      {
        $set: {
          refresh_token: newRefreshToken,
        },
      }
    );

    return res.status(200).json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or Expired Refresh Token.",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  refreshUserToken,
};