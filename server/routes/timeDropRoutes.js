const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const TimeDrop = require("../models/TimeDrop");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const {
  sendTimeDropEmail,
} = require("../utils/emailService");

const router = express.Router();

/* =================================
   VOICE NOTE UPLOAD
================================= */

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("audio/")) {
      cb(null, true);
    } else {
      cb(
        new Error("Only audio files are allowed"),
        false
      );
    }
  },
});

/* =================================
   CREATE TIMEDROP
================================= */

router.post(
  "/",
  authMiddleware,
  upload.single("voiceNote"),

  async (req, res) => {
    try {
      const {
        title,
        recipientEmail,
        message,
        unlockAt,
      } = req.body;

      /* VALIDATION */

      if (
        !title ||
        !recipientEmail ||
        !message ||
        !unlockAt
      ) {
        return res.status(400).json({
          success: false,
          message: "Please fill all required fields",
        });
      }

      const unlockDate = new Date(unlockAt);

      if (
        Number.isNaN(unlockDate.getTime()) ||
        unlockDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Unlock date must be in the future",
        });
      }

      /* SAVE VOICE NOTE */

      let voiceNotePath = null;

      if (req.file) {
        const uploadDir = path.join(
          __dirname,
          "../uploads"
        );

        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, {
            recursive: true,
          });
        }

        let extension = path.extname(
          req.file.originalname
        );

        if (!extension) {
          extension = ".webm";
        }

        const fileName = `${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}${extension}`;

        const fullPath = path.join(
          uploadDir,
          fileName
        );

        fs.writeFileSync(
          fullPath,
          req.file.buffer
        );

        voiceNotePath = `/uploads/${fileName}`;
      }

      /* CREATE TIMEDROP */

      const timeDrop = await TimeDrop.create({
        sender: req.user.userId,

        recipientEmail:
          recipientEmail.toLowerCase().trim(),

        title: title.trim(),

        message,

        unlockAt: unlockDate,

        voiceNote: voiceNotePath,
      });

      /* GET SENDER */

      const sender = await User.findById(
        req.user.userId
      ).select("name email");

      /* EMAIL RECIPIENT */

      try {
        await sendTimeDropEmail({
          recipientEmail:
            timeDrop.recipientEmail,

          senderName:
            sender?.name || "Someone",

          title:
            timeDrop.title,

          unlockAt:
            timeDrop.unlockAt,
        });

        console.log(
          `TimeDrop email sent to ${timeDrop.recipientEmail} ✅`
        );
      } catch (emailError) {
        // Email failure should NOT delete/fail the TimeDrop.
        console.error(
          "TimeDrop created, but email notification failed:",
          emailError.message
        );
      }

      return res.status(201).json({
        success: true,

        message:
          "TimeDrop sealed successfully 🔒",

        timeDrop: {
          id: timeDrop._id,

          title:
            timeDrop.title,

          recipientEmail:
            timeDrop.recipientEmail,

          unlockAt:
            timeDrop.unlockAt,

          hasVoiceNote:
            Boolean(timeDrop.voiceNote),
        },
      });
    } catch (error) {
      console.error(
        "CREATE TIMEDROP ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =================================
   GET SENT TIMEDROPS
================================= */

router.get(
  "/",
  authMiddleware,

  async (req, res) => {
    try {
      const timeDrops =
        await TimeDrop.find({
          sender: req.user.userId,
        })
          // Never expose secret content in dashboard list.
          .select("-message -voiceNote")
          .sort({
            createdAt: -1,
          });

      return res.json({
        success: true,
        timeDrops,
      });
    } catch (error) {
      console.error(
        "GET SENT TIMEDROPS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =================================
   GET RECEIVED TIMEDROPS
================================= */

router.get(
  "/received/all",
  authMiddleware,

  async (req, res) => {
    try {
      const currentUser =
        await User.findById(
          req.user.userId
        );

      if (!currentUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const receivedDrops =
        await TimeDrop.find({
          recipientEmail:
            currentUser.email
              .toLowerCase()
              .trim(),
        })
          // Keep secret message/audio hidden in list.
          .select("-message -voiceNote")
          .populate(
            "sender",
            "name email"
          )
          .sort({
            createdAt: -1,
          });

      return res.json({
        success: true,
        timeDrops: receivedDrops,
      });
    } catch (error) {
      console.error(
        "GET RECEIVED TIMEDROPS ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =================================
   GET SINGLE TIMEDROP
================================= */

router.get(
  "/:id",
  authMiddleware,

  async (req, res) => {
    try {
      const currentUser =
        await User.findById(
          req.user.userId
        );

      if (!currentUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const timeDrop =
        await TimeDrop.findById(
          req.params.id
        ).populate(
          "sender",
          "name email"
        );

      if (!timeDrop) {
        return res.status(404).json({
          success: false,
          message: "TimeDrop not found",
        });
      }

      /* ACCESS CHECK */

      const isSender =
        timeDrop.sender._id.toString() ===
        req.user.userId;

      const isRecipient =
        timeDrop.recipientEmail
          .toLowerCase()
          .trim() ===
        currentUser.email
          .toLowerCase()
          .trim();

      if (!isSender && !isRecipient) {
        return res.status(403).json({
          success: false,

          message:
            "You do not have access to this TimeDrop",
        });
      }

      /* UNLOCK CHECK */

      const unlocked =
        new Date() >=
        new Date(timeDrop.unlockAt);

      /* 🔒 LOCKED */

      if (!unlocked) {
        return res.json({
          success: true,
          unlocked: false,

          timeDrop: {
            id:
              timeDrop._id,

            title:
              timeDrop.title,

            sender: {
              name:
                timeDrop.sender.name,

              email:
                timeDrop.sender.email,
            },

            recipientEmail:
              timeDrop.recipientEmail,

            unlockAt:
              timeDrop.unlockAt,

            createdAt:
              timeDrop.createdAt,

            openedAt:
              timeDrop.openedAt,
          },
        });
      }

      /* ✨ UNLOCKED */

      return res.json({
        success: true,
        unlocked: true,

        timeDrop: {
          id:
            timeDrop._id,

          title:
            timeDrop.title,

          sender: {
            name:
              timeDrop.sender.name,

            email:
              timeDrop.sender.email,
          },

          recipientEmail:
            timeDrop.recipientEmail,

          message:
            timeDrop.message,

          voiceNote:
            timeDrop.voiceNote,

          unlockAt:
            timeDrop.unlockAt,

          createdAt:
            timeDrop.createdAt,

          openedAt:
            timeDrop.openedAt,
        },
      });
    } catch (error) {
      console.error(
        "GET TIMEDROP ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =================================
   MARK TIMEDROP AS OPENED
================================= */

router.patch(
  "/:id/open",
  authMiddleware,

  async (req, res) => {
    try {
      const currentUser =
        await User.findById(
          req.user.userId
        );

      const timeDrop =
        await TimeDrop.findById(
          req.params.id
        );

      if (!currentUser || !timeDrop) {
        return res.status(404).json({
          success: false,
          message: "TimeDrop not found",
        });
      }

      /* ONLY RECIPIENT CAN MARK OPENED */

      const isRecipient =
        timeDrop.recipientEmail
          .toLowerCase()
          .trim() ===
        currentUser.email
          .toLowerCase()
          .trim();

      if (!isRecipient) {
        return res.status(403).json({
          success: false,

          message:
            "Only the recipient can open this TimeDrop",
        });
      }

      /* MUST BE UNLOCKED */

      if (
        new Date() <
        new Date(timeDrop.unlockAt)
      ) {
        return res.status(403).json({
          success: false,

          message:
            "This TimeDrop is still locked",
        });
      }

      /* SAVE OPENED TIME */

      if (!timeDrop.openedAt) {
        timeDrop.openedAt =
          new Date();

        await timeDrop.save();
      }

      return res.json({
        success: true,

        message:
          "TimeDrop marked as opened",

        openedAt:
          timeDrop.openedAt,
      });
    } catch (error) {
      console.error(
        "OPEN TIMEDROP ERROR:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

/* =================================
   EXPORT ROUTER
================================= */

module.exports = router;