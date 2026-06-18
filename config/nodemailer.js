const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify the SMTP connection on startup so misconfiguration shows up in logs
// immediately instead of silently failing on the first real signup attempt.
transporter.verify((err, success) => {
  if (err) {
    console.error("Nodemailer SMTP connection failed:", err.message);
    console.error(
      "Check EMAIL_USER/EMAIL_PASS env vars. EMAIL_PASS must be a Google App Password, not your normal Gmail password."
    );
  } else {
    console.log("Nodemailer SMTP connection verified successfully");
  }
});

module.exports = transporter;
