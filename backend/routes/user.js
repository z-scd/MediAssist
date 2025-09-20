const express = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Medicine = require("../models/Medicine");
const MedicationLog = require("../models/MedicationLog");
const { auth } = require("../middleware/auth");

const router = express.Router();

// Update health profile
router.put(
  "/health-profile",
  auth,
  [
    body("allergies").optional().isArray(),
    body("chronicConditions").optional().isArray(),
    body("emergencyContact.name").optional().notEmpty(),
    body("emergencyContact.phone").optional().isMobilePhone(),
    body("emergencyContact.relationship").optional().notEmpty(),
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

      const user = await User.findById(req.user.id);
      user.healthProfile = {
        ...user.healthProfile,
        ...req.body,
      };
      await user.save();

      res.json({
        success: true,
        message: "Health profile updated successfully",
        healthProfile: user.healthProfile,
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

// Update preferences
router.put("/preferences", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.preferences = {
      ...user.preferences,
      ...req.body,
    };
    await user.save();

    res.json({
      success: true,
      message: "Preferences updated successfully",
      preferences: user.preferences,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get dashboard data
router.get("/dashboard", auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get user's active medicines
    const activeMedicines = await Medicine.countDocuments({
      user: req.user.id,
      isActive: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() },
    });

    // Get today's medication schedule
    const todaysSchedule = await MedicationLog.find({
      user: req.user.id,
      scheduledTime: {
        $gte: today,
        $lt: tomorrow,
      },
    })
      .populate("medicine", "name dosage")
      .sort({ scheduledTime: 1 });

    // Get adherence stats for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const adherenceStats = await MedicationLog.aggregate([
      {
        $match: {
          user: req.user._id,
          scheduledTime: { $gte: thirtyDaysAgo, $lt: today },
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Get upcoming medicines (next 7 days ending)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const upcomingEnding = await Medicine.find({
      user: req.user.id,
      isActive: true,
      endDate: {
        $gte: today,
        $lte: nextWeek,
      },
    }).sort({ endDate: 1 });

    res.json({
      success: true,
      dashboard: {
        activeMedicines,
        todaysSchedule,
        adherenceStats,
        upcomingEnding,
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

// Get eligible caretakers
router.get("/eligible-caretakers", auth, async (req, res) => {
  try {
    const eligibleCaretakers = await User.find({
      _id: { $ne: req.user.id }, // Exclude the current user
      role: { $in: ["caretaker", "admin"] }, // Only include caretakers or admins
    }).select("firstName lastName email"); // Select relevant fields

    res.json({
      success: true,
      caretakers: eligibleCaretakers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Add caretaker
router.post(
  "/caretakers",
  auth,
  [body("caretakerId").isMongoId().withMessage("Invalid caretaker ID")],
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

      const { caretakerId } = req.body;

      const caretaker = await User.findById(caretakerId);

      if (!caretaker || !["caretaker", "admin"].includes(caretaker.role)) {
        return res.status(404).json({
          success: false,
          message: "Caretaker not found or user is not a caretaker",
        });
      }

      const user = await User.findById(req.user.id);

      if (user.caretakers.includes(caretaker._id)) {
        return res.status(400).json({
          success: false,
          message: "Caretaker already added",
        });
      }

      user.caretakers.push(caretaker._id);
      await user.save();

      // Add user to caretaker's assigned users
      caretaker.assignedUsers.push(user._id);
      await caretaker.save();

      res.json({
        success: true,
        message: "Caretaker added successfully",
        caretaker: {
          id: caretaker._id,
          firstName: caretaker.firstName,
          lastName: caretaker.lastName,
          email: caretaker.email,
          joined: caretaker.createdAt,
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

// Get user's caretakers
router.get("/caretakers", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "caretakers",
      "firstName lastName email profilePhoto"
    );

    res.json({
      success: true,
      caretakers: user.caretakers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Remove caretaker
router.delete("/caretakers/:caretakerId", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const caretaker = await User.findById(req.params.caretakerId);

    if (!caretaker) {
      return res.status(404).json({
        success: false,
        message: "Caretaker not found",
      });
    }

    user.caretakers.pull(caretaker._id);
    await user.save();

    caretaker.assignedUsers.pull(user._id);
    await caretaker.save();

    res.json({
      success: true,
      message: "Caretaker removed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
    console.log(`Attempting to fetch user with ID: ${req.params.id}`);
    try {
        const user = await User.findById(req.params.id).select('-password -__v -email'); // Removed -role from exclusion
        if (!user) {
            console.log(`User with ID: ${req.params.id} not found.`);
            return res.status(404).json({ msg: 'User not found' });
        }
        console.log(`Successfully fetched user with ID: ${req.params.id}`);
        res.json(user);
    } catch (err) {
        console.error(`Error fetching user with ID: ${req.params.id}`, err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
