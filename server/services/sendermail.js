const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Send Verification Email
const sendverificationEmail = async (email, name, token) => {
  try {
    const verifyLink = `http://localhost:3001/verify/${token}`;

    await transporter.sendMail({
      from: `"ShopMate" <${process.env.SMTP_EMAIL}>`,
      to: email,
      subject: "Verify Your Email",
      html: `
        <h2>Welcome ${name}</h2>
        <p>Please verify your email to activate your account.</p>
        <a href="${verifyLink}">Verify Email</a>
      `,
    });

    console.log("Verification email sent successfully.");
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};

// Send Normal Email
const sendEmail = async (to, subject, text, html) => {
  try {
    await transporter.sendMail({
      from: `"ShopMate" <${process.env.SMTP_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("Email sent successfully.");
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};

module.exports = {
  sendverificationEmail,
  sendEmail,
};