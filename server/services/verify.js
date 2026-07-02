const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    console.log("JWT_SECRET:", process.env.JWT_SECRET);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);

    const db = getDB();

    await db.collection("users").updateOne(
      { email: decoded.email },
      {
        $set: {
          isVerified: true,
          verifiedAt: new Date(),
        },
      }
    );

    res.redirect("http://localhost:5173/login?verified=true");
  } catch (error) {
    console.error("Verify Email Error:", error);

    res.redirect(
      "http://localhost:5173/login?error=Invalid%20or%20expired%20verification%20link"
    );
  }
};

module.exports = { verifyEmail };