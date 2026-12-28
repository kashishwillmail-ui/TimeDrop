
const FRONTEND_URL = "https://timedrop-frontend.onrender.com";

/* =================================
   HTML ESCAPE
================================= */

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

/* =================================
   SEND TIMEDROP EMAIL USING BREVO
================================= */

const sendTimeDropEmail = async ({
  recipientEmail,
  senderName,
  title,
  unlockAt,
}) => {
  const formattedDate = new Date(unlockAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo API key or sender email is missing.");
  }

  const safeSenderName = escapeHtml(senderName);
  const safeTitle = escapeHtml(title);
  const safeDate = escapeHtml(formattedDate);

  const html = `
    <div style="
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: auto;
      padding: 30px;
      background: #11111b;
      color: #ffffff;
      border-radius: 18px;
    ">

      <h1 style="color: #b59cff;">
        ⏳ TimeDrop
      </h1>

      <h2>
        You've received something from the future 💌
      </h2>

      <p style="font-size: 16px;">
        <strong>${safeSenderName}</strong>
        created a TimeDrop for you.
      </p>

      <div style="
        margin: 25px 0;
        padding: 25px;
        background: #1c1c2e;
        border-radius: 12px;
      ">

        <h2>✨ TimeDrop</h2>

        <p style="font-size: 20px;">
          ${safeTitle}
        </p>

        <p style="font-size: 17px;">
          🔒 Unlocks on
          <strong>${safeDate}</strong>.
        </p>

      </div>

      <p style="font-size: 17px;">
        No peeking until then 👀
      </p>

      <p style="color: #aaa;">
        Your message stays sealed until its moment arrives.
      </p>

      <div style="text-align: center; margin: 35px 0 20px;">

        <a href="${FRONTEND_URL}/login"
           style="
             display: inline-block;
             padding: 16px 32px;
             background: #a78bfa;
             color: #11111b;
             text-decoration: none;
             border-radius: 10px;
             font-size: 17px;
             font-weight: bold;
           ">
           🔐 Login to TimeDrop
        </a>

      </div>

      <p style="
        text-align: center;
        color: #aaa;
        font-size: 14px;
      ">
        Visit our website:
        <br/>

        <a href="${FRONTEND_URL}"
           style="color: #b59cff;">
          ${FRONTEND_URL}
        </a>
      </p>

      <hr style="
        border: none;
        border-top: 1px solid #333;
        margin: 30px 0;
      "/>

      <p style="color: #888;">
        — TimeDrop ✨
      </p>

    </div>
  `;

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",

      headers: {
        "accept": "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },

      body: JSON.stringify({
        sender: {
          name: "TimeDrop",
          email: senderEmail,
        },

        to: [
          {
            email: recipientEmail,
          },
        ],

        subject: "💌 Someone sent you a TimeDrop!",

        htmlContent: html,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("Brevo email error:", data);

    throw new Error(
      data.message || "Failed to send TimeDrop email."
    );
  }

  console.log("Brevo email sent:", data.messageId);

  return data;
};

module.exports = {
  sendTimeDropEmail,
};
