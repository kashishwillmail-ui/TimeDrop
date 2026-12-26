const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const timeDropRoutes = require("./routes/timeDropRoutes");

const {
  transporter,
} = require("./utils/emailService");

const app = express();

/* ================================
   MIDDLEWARE
================================ */

app.use(cors());
app.use(express.json());

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

/* ================================
   DATABASE
================================ */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");
  })
  .catch((error) => {
    console.error(
      "MongoDB connection failed ❌"
    );
    console.error(error.message);
  });

/* ================================
   ROUTES
================================ */

app.get("/direct-test", (req, res) => {
  res.json({
    success: true,
    message: "Direct server route working",
  });
});

app.use("/api/auth", authRoutes);

app.use(
  "/api/timedrops",
  timeDropRoutes
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TimeDrop API is running 🚀",
  });
});

/* ================================
   START SERVER
================================ */

const PORT =
  process.env.PORT || 5001;

app.listen(PORT, async () => {
  console.log(
    `TimeDrop server running on port ${PORT}`
  );

  try {
    await transporter.verify();

    console.log(
      "Email service connected ✅"
    );
  } catch (error) {
    console.error(
      "Email service connection failed ❌"
    );

    console.error(error.message);
  }
});