const nodemailer = require("nodemailer");

/* =================================
   GMAIL SMTP CONNECTION
================================= */

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },

  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

/* =================================
   SEND TIMEDROP EMAIL
================================= */

const sendTimeDropEmail = async ({
  recipientEmail,
  senderName,
  title,
  unlockAt,
}) => {
  const formattedDate = new Date(
    unlockAt
  ).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const mailOptions = {
    from: `"TimeDrop ⏳" <${process.env.EMAIL_USER}>`,

    to: recipientEmail,

    subject: "💌 Someone sent you a TimeDrop!",

    html: `
      <div
        style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: auto;
          padding: 30px;
          background: #11111b;
          color: #ffffff;
          border-radius: 18px;
        "
      >
        <h1 style="color: #b59cff;">
          ⏳ TimeDrop
        </h1>

        <h2>
          You've received something from the future 💌
        </h2>

        <p style="font-size: 16px;">
          <strong>${senderName}</strong>
          created a TimeDrop for you.
        </p>

        <div
          style="
            margin: 25px 0;
            padding: 20px;
            background: #1c1c2e;
            border-radius: 12px;
          "
        >
          <p>
            <strong>✨ TimeDrop</strong>
          </p>

          <p>${title}</p>

          <p>
            🔒 Unlocks on
            <strong>${formattedDate}</strong>.
          </p>
        </div>

        <p>No peeking until then 👀</p>

        <p style="color: #aaa;">
          Your message stays sealed until its moment arrives.
        </p>

        <hr
          style="
            border: none;
            border-top: 1px solid #333;
            margin: 25px 0;
          "
        />

        <p style="color: #888;">
          — TimeDrop ✨
        </p>
      </div>
    `,
  };

  const info = await transporter.sendMail(
    mailOptions
  );

  console.log(
    "Email sent:",
    info.messageId
  );

  return info;
};

module.exports = {
  transporter,
  sendTimeDropEmail,
};