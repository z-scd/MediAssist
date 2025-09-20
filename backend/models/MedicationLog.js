const mongoose = require("mongoose");

const medicationLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    scheduledTime: {
      type: Date,
      required: true,
    },
    takenTime: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "taken", "missed", "skipped", "reminder_sent"],
      default: "pending",
    },
    notes: String,
    sideEffectsReported: [String],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("MedicationLog", medicationLogSchema);
