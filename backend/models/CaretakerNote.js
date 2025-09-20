const mongoose = require("mongoose");

const caretakerNoteSchema = new mongoose.Schema(
  {
    caretaker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
    },
    note: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["general", "medication", "health", "reminder"],
      default: "general",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CaretakerNote", caretakerNoteSchema);
