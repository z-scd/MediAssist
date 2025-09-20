const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      amount: {
        type: Number,
        required: true,
      },
      unit: {
        type: String,
        required: true,
        enum: ["mg", "ml", "tablets", "capsules", "drops", "teaspoons"],
      },
    },
    frequency: {
      timesPerDay: {
        type: Number,
        required: true,
        min: 1,
        max: 24,
      },
      specificTimes: [String], // e.g., ["08:00", "14:00", "20:00"]
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    medicalCondition: {
      type: String,
      required: true,
    },
    instructions: {
      type: String,
      required: true,
    },
    medicinePhoto: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sideEffects: [String],
    notes: [String],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Medicine", medicineSchema);
