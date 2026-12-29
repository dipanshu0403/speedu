const nodemailer = require("nodemailer");
const REQUEST_TIMEOUT_MS = 15000;

function createTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error("Email provider is not configured. Set EMAIL_USER and EMAIL_PASS.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: REQUEST_TIMEOUT_MS,
    greetingTimeout: REQUEST_TIMEOUT_MS,
    socketTimeout: REQUEST_TIMEOUT_MS,
  });
}

async function sendOtpEmail(email, otp) {
  const transporter = createTransporter();
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "Your Speedu OTP",
      text: `Your Speedu OTP is ${otp}. It expires in 5 minutes.`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.5;color:#0f172a">
          <h2>Your Speedu OTP</h2>
          <p>Use this code to continue:</p>
          <p style="font-size:28px;font-weight:700;letter-spacing:4px">${otp}</p>
          <p>This OTP expires in 5 minutes.</p>
        </div>
      `,
    });
  } catch (error) {
    if (error.code === "EAUTH" || error.responseCode === 535) {
      error.publicMessage = "Email service credentials are invalid. Check EMAIL_USER and EMAIL_PASS.";
    } else if (error.code === "ETIMEDOUT" || error.code === "ESOCKET") {
      error.publicMessage = "Email service timed out. Please try again.";
    } else {
      error.publicMessage = "Could not send OTP email. Please try again.";
    }
    throw error;
  } finally {
    transporter.close();
  }

  return { sent: true, provider: "gmail" };
}

module.exports = {
  sendOtpEmail,
};