const express = require("express");
const User = require("../models/User");
const Medicine = require("../models/Medicine");
const MedicationLog = require("../models/MedicationLog");
const CaretakerNote = require("../models/CaretakerNote");
const { auth, authorize } = require("../middleware/auth");

const router = express.Router();

// Get system statistics
router.get("/stats", auth, authorize("admin"), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalCaretakers = await User.countDocuments({ role: "caretaker" });
    const activeMedicines = await Medicine.countDocuments({ isActive: true });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysDoses = await MedicationLog.countDocuments({
      scheduledTime: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    const missedDoses = await MedicationLog.countDocuments({
      scheduledTime: {
        $gte: today,
        $lt: tomorrow,
      },
      status: "missed",
    });

    // User registration trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const registrationTrend = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalCaretakers,
        activeMedicines,
        todaysDoses,
        missedDoses,
        registrationTrend,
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

// Get all users with pagination
router.get("/users", auth, authorize("admin"), async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", role = "" } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select("-password -emailVerificationToken -phoneVerificationToken")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        current: parseInt(page),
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

// Update user role
router.put(
  "/users/:userId/role",
  auth,
  authorize("admin"),
  async (req, res) => {
    try {
      const { role } = req.body;

      if (!["user", "caretaker", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role",
        });
      }

      const user = await User.findByIdAndUpdate(
        req.params.userId,
        { role },
        { new: true }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.json({
        success: true,
        message: "User role updated successfully",
        user,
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

// Deactivate user
router.put(
  "/users/:userId/deactivate",
  auth,
  authorize("admin"),
  async (req, res) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.params.userId,
        { isActive: false },
        { new: true }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Deactivate user's medicines
      await Medicine.updateMany({ user: user._id }, { isActive: false });

      res.json({
        success: true,
        message: "User deactivated successfully",
        user,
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

// Get all medicines with filters
router.get("/medicines", auth, authorize("admin"), async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "", isActive = "" } = req.query;

    const query = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }
    if (isActive !== "") {
      query.isActive = isActive === "true";
    }

    const medicines = await Medicine.find(query)
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Medicine.countDocuments(query);

    res.json({
      success: true,
      medicines,
      pagination: {
        current: parseInt(page),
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

// Moderate medicine (approve/disapprove medicine photos)
router.put(
  "/medicines/:medicineId/moderate",
  auth,
  authorize("admin"),
  async (req, res) => {
    try {
      const { approved } = req.body;

      const medicine = await Medicine.findById(req.params.medicineId);
      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        });
      }

      if (!approved) {
        medicine.medicinePhoto = null;
      }

      medicine.moderated = true;
      medicine.moderatedBy = req.user.id;
      medicine.moderatedAt = new Date();

      await medicine.save();

      res.json({
        success: true,
        message: `Medicine ${
          approved ? "approved" : "photo removed"
        } successfully`,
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

// Get system logs (medication adherence overview)
router.get("/logs", auth, authorize("admin"), async (req, res) => {
  try {
    const { page = 1, limit = 50, status = "", userId = "" } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }
    if (userId) {
      query.user = userId;
    }

    const logs = await MedicationLog.find(query)
      .populate("user", "firstName lastName email")
      .populate("medicine", "name dosage")
      .sort({ scheduledTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MedicationLog.countDocuments(query);

    res.json({
      success: true,
      logs,
      pagination: {
        current: parseInt(page),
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

// Export user data
router.get("/export/users", auth, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password -emailVerificationToken -phoneVerificationToken")
      .lean();

    res.json({
      success: true,
      data: users,
      exportedAt: new Date(),
      count: users.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = router;
