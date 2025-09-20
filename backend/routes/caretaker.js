const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Medicine = require("../models/Medicine");
const MedicationLog = require("../models/MedicationLog");
const CaretakerNote = require("../models/CaretakerNote");
const { auth, authorize } = require("../middleware/auth");
const emailService = require("../services/emailService");

const router = express.Router();

// Get assigned patients
router.get(
  "/patients",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      const caretaker = await User.findById(req.user.id).populate(
        "assignedUsers",
        "firstName lastName email phone profilePhoto healthProfile"
      );

      res.json({
        success: true,
        patients: caretaker.assignedUsers,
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

// Get patient details
router.get(
  "/patients/:patientId",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      // Verify caretaker has access to this patient
      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const patient = await User.findById(req.params.patientId).select(
        "-password -emailVerificationToken -phoneVerificationToken"
      );

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      // Get patient's active medicines
      const medicines = await Medicine.find({
        user: patient._id,
        isActive: true,
      });

      // Get recent medication logs
      const recentLogs = await MedicationLog.find({
        user: patient._id,
      })
        .populate("medicine", "name dosage")
        .sort({ scheduledTime: -1 })
        .limit(20);

      res.json({
        success: true,
        patient: {
          ...patient.toObject(),
          medicines,
          recentLogs,
        },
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

// Get patient's medication schedule
router.get(
  "/patients/:patientId/schedule",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const { date } = req.query;
      const targetDate = date ? new Date(date) : new Date();
      targetDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const schedule = await MedicationLog.find({
        user: req.params.patientId,
        scheduledTime: {
          $gte: targetDate,
          $lt: nextDay,
        },
      })
        .populate("medicine", "name dosage instructions")
        .sort({ scheduledTime: 1 });

      res.json({
        success: true,
        schedule,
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

// Add note for patient
router.post(
  "/patients/:patientId/notes",
  auth,
  authorize("caretaker", "admin"),
  [
    body("note").notEmpty().withMessage("Note content is required"),
    body("category")
      .optional()
      .isIn(["general", "medication", "health", "reminder"]),
    body("priority").optional().isIn(["low", "medium", "high"]),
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

      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const note = new CaretakerNote({
        caretaker: req.user.id,
        patient: req.params.patientId,
        note: req.body.note,
        category: req.body.category || "general",
        priority: req.body.priority || "medium",
        medicine: req.body.medicine,
      });

      await note.save();

      res.status(201).json({
        success: true,
        message: "Note added successfully",
        note,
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

// Get notes for patient
router.get(
  "/patients/:patientId/notes",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const { page = 1, limit = 10 } = req.query;

      const notes = await CaretakerNote.find({
        patient: req.params.patientId,
      })
        .populate("caretaker", "firstName lastName")
        .populate("medicine", "name")
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await CaretakerNote.countDocuments({
        patient: req.params.patientId,
      });

      res.json({
        success: true,
        notes,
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
  }
);

// Get missed doses alerts
router.get(
  "/alerts/missed-doses",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      const caretaker = await User.findById(req.user.id);
      const patientIds = caretaker.assignedUsers;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const missedDoses = await MedicationLog.find({
        user: { $in: patientIds },
        status: "missed",
        scheduledTime: {
          $gte: yesterday,
          $lt: today,
        },
      })
        .populate("user", "firstName lastName email phone")
        .populate("medicine", "name dosage")
        .sort({ scheduledTime: -1 });

      res.json({
        success: true,
        missedDoses,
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

// Get adherence report for patient
router.get(
  "/patients/:patientId/adherence",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    try {
      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const { days = 30 } = req.query;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);

      const adherenceData = await MedicationLog.aggregate([
        {
          $match: {
            user: new mongoose.Types.ObjectId(req.params.patientId),
            scheduledTime: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              date: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$scheduledTime",
                },
              },
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: "$_id.date",
            statuses: {
              $push: {
                status: "$_id.status",
                count: "$count",
              },
            },
            totalDoses: { $sum: "$count" },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]);

      res.json({
        success: true,
        adherenceData,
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

// Send custom reminder for a patient's medication log
router.post(
  "/patients/:patientId/send-reminder/:logId",
  auth,
  authorize("caretaker", "admin"),
  async (req, res) => {
    console.log("Received request to send reminder for patient:", req.params.patientId, "log:", req.params.logId);
    try {
      const caretaker = await User.findById(req.user.id);
      if (!caretaker.assignedUsers.includes(req.params.patientId)) {
        console.log("Access denied: Caretaker not assigned to patient.");
        return res.status(403).json({
          success: false,
          message: "Access denied to this patient",
        });
      }

      const log = await MedicationLog.findById(req.params.logId);

      if (!log) {
        console.log("Medication log not found for ID:", req.params.logId);
        return res.status(404).json({
          success: false,
          message: "Medication log not found",
        });
      }

      if (log.user.toString() !== req.params.patientId) {
        console.log("Access denied: Log does not belong to patient.");
        return res.status(403).json({
          success: false,
          message: "Medication log does not belong to this patient",
        });
      }

      // Here you would integrate with your notification service
      // For now, we'll just update the log status and send a success message
      // You might want to add a new status like 'reminder_sent' or just log the action
      log.status = "reminder_sent"; // Or handle as appropriate
      await log.save();
      console.log("Medication log status updated to reminder_sent for log ID:", req.params.logId);

      // Fetch patient and medicine details for the reminder email
      const patientUser = await User.findById(req.params.patientId);
      const medicine = await Medicine.findById(log.medicine);

      if (patientUser && medicine) {
        console.log("Attempting to send reminder email to:", patientUser.email);
        await emailService.sendMedicationReminder(
          patientUser,
          medicine,
          log.scheduledTime
        );
        console.log("Reminder email sent successfully to:", patientUser.email);
      } else {
        console.log("Could not send reminder email: patient or medicine not found.");
      }

      res.json({
        success: true,
        message: "Reminder sent successfully",
      });
    } catch (error) {
      console.error("Server error while sending reminder:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
        error: error.message,
      });
    }
  }
);

module.exports = router;
