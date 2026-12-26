
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const timeDropRoutes = require("./routes/timeDropRoutes");

const { transporter } = require("./utils/emailService");

const app = express();

/* ================================
   CORS CONFIGURATION
================================ */

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

/* ================================
   DATABASE CONNECTION
================================ */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected ✅");
  })
  .catch((error) => {
    console.error("MongoDB connection failed ❌");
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
app.use("/api/timedrops", timeDropRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TimeDrop API is running 🚀",
  });
});

/* ================================
   ERROR HANDLER
================================ */

app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  res.status(500).json({
    success: false,
    message: "Something went wrong on the server",
  });
});

/* ================================
   START SERVER
================================ */

const PORT = process.env.PORT || 5001;

app.listen(PORT, async () => {
  console.log(`TimeDrop server running on port ${PORT}`);

  try {
    await transporter.verify();
    console.log("Email service connected ✅");
  } catch (error) {
    console.error("Email service connection failed ❌");
    console.error(error.message);
  }
});
