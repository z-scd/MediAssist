const express = require("express");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const path = require("path");
const Medicine = require("../models/Medicine");
const MedicationLog = require("../models/MedicationLog");
const { auth } = require("../middleware/auth");

const router = express.Router();

// Multer configuration for medicine photos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/medicines/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(
        file.originalname
      )}`
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Add medicine
router.post(
  "/",
  auth,
  [
    body("name").notEmpty().withMessage("Medicine name is required"),
    body("dosage.amount")
      .isNumeric()
      .withMessage("Dosage amount must be a number"),
    body("dosage.unit").notEmpty().withMessage("Dosage unit is required"),
    body("frequency.timesPerDay")
      .isInt({ min: 1, max: 24 })
      .withMessage("Times per day must be between 1 and 24"),
    body("startDate")
      .isISO8601()
      .withMessage("Start date must be a valid date"),
    body("endDate").isISO8601().withMessage("End date must be a valid date"),
    body("medicalCondition")
      .notEmpty()
      .withMessage("Medical condition is required"),
    body("instructions").notEmpty().withMessage("Instructions are required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation errors",
          errors: errors.array(),
        });
      }

      const medicineData = {
        ...req.body,
        user: req.user.id,
      };

      const medicine = new Medicine(medicineData);
      await medicine.save();

      // Create medication log entries for reminders
      await createMedicationLogs(medicine);

      res.status(201).json({
        success: true,
        message: "Medicine added successfully",
        medicine,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// Upload medicine photo
router.post(
  "/:id/photo",
  auth,
  upload.single("medicinePhoto"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      const medicine = await Medicine.findOne({
        _id: req.params.id,
        user: req.user.id,
      });

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        });
      }

      medicine.medicinePhoto = `/uploads/medicines/${req.file.filename}`;
      await medicine.save();

      res.json({
        success: true,
        message: "Medicine photo uploaded successfully",
        medicinePhoto: medicine.medicinePhoto,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// Get user's medicines
router.get("/", auth, async (req, res) => {
  try {
    const medicines = await Medicine.find({
      user: req.user.id,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      medicines,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get medicine by ID
router.get("/:id", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    res.json({
      success: true,
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Update medicine
router.put("/:id", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    // Update medication logs if frequency or dates changed
    await updateMedicationLogs(medicine);

    res.json({
      success: true,
      message: "Medicine updated successfully",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Delete medicine
router.delete("/:id", auth, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isActive: false },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    res.json({
      success: true,
      message: "Medicine deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Log medication taken
router.post(
  "/:id/log",
  auth,
  [
    body("status")
      .isIn(["taken", "missed", "skipped"])
      .withMessage("Invalid status"),
  ],
  async (req, res) => {
    try {
      const { status, notes, sideEffectsReported } = req.body;

      const medicine = await Medicine.findOne({
        _id: req.params.id,
        user: req.user.id,
      });

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        });
      }

      const medicationLog = new MedicationLog({
        user: req.user.id,
        medicine: medicine._id,
        scheduledTime: new Date(),
        takenTime: status === "taken" ? new Date() : null,
        status,
        notes,
        sideEffectsReported,
      });

      await medicationLog.save();

      res.json({
        success: true,
        message: "Medication log updated successfully",
        log: medicationLog,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// Get medication history
router.get("/:id/history", auth, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    const history = await MedicationLog.find({
      medicine: medicine._id,
    })
      .sort({ scheduledTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("medicine", "name dosage");

    const total = await MedicationLog.countDocuments({
      medicine: medicine._id,
    });

    res.json({
      success: true,
      history,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Helper function to create medication logs
async function createMedicationLogs(medicine) {
  const logs = [];
  const currentDate = new Date(medicine.startDate);
  const endDate = new Date(medicine.endDate);

  while (currentDate <= endDate) {
    for (const time of medicine.frequency.specificTimes) {
      const [hours, minutes] = time.split(":");
      const scheduledTime = new Date(currentDate);
      scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      logs.push({
        user: medicine.user,
        medicine: medicine._id,
        scheduledTime,
        status: "pending",
      });
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }

  if (logs.length > 0) {
    await MedicationLog.insertMany(logs);
  }
}

// Helper function to update medication logs
async function updateMedicationLogs(medicine) {
  // Remove future pending logs
  await MedicationLog.deleteMany({
    medicine: medicine._id,
    status: "pending",
    scheduledTime: { $gt: new Date() },
  });

  // Create new logs based on updated schedule
  await createMedicationLogs(medicine);
}

module.exports = router;
