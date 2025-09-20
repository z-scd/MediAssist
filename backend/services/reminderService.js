const moment = require("moment");
const User = require("../models/User");
const Medicine = require("../models/Medicine");
const MedicationLog = require("../models/MedicationLog");
const emailService = require("./emailService");
const smsService = require("./smsService");

class ReminderService {
  async checkAndSendReminders() {
    try {
      const now = new Date();
      const fiveMinutesAgo = new Date(now.getTime() - 5 * 60000);

      // Find pending medication logs that are due
      const dueLogs = await MedicationLog.find({
        status: "pending",
        scheduledTime: {
          $gte: fiveMinutesAgo,
          $lte: now,
        },
      })
        .populate("user")
        .populate("medicine");

      for (const log of dueLogs) {
        await this.sendReminder(log);
      }

      // Check for missed doses (15 minutes past scheduled time)
      const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60000);
      const missedLogs = await MedicationLog.find({
        status: "pending",
        scheduledTime: {
          $lt: fifteenMinutesAgo,
        },
      })
        .populate("user")
        .populate("medicine");

      for (const log of missedLogs) {
        await this.handleMissedDose(log);
      }
    } catch (error) {
      console.error("Reminder service error:", error);
    }
  }

  async sendReminder(medicationLog) {
    try {
      const { user, medicine, scheduledTime } = medicationLog;

      // Send email reminder if enabled
      if (user.preferences.emailReminders) {
        await emailService.sendMedicationReminder(
          user,
          medicine,
          scheduledTime
        );
      }

      // Send SMS reminder if enabled
      if (user.preferences.smsReminders) {
        await smsService.sendMedicationReminder(
          user.phone,
          medicine.name,
          medicine.dosage
        );
      }

      console.log(`Reminder sent to ${user.email} for ${medicine.name}`);
    } catch (error) {
      console.error("Error sending reminder:", error);
    }
  }

  async handleMissedDose(medicationLog) {
    try {
      // Mark as missed
      medicationLog.status = "missed";
      await medicationLog.save();

      const user = await User.findById(medicationLog.user._id).populate(
        "caretakers"
      );

      // Notify caretakers about missed dose
      for (const caretaker of user.caretakers) {
        await emailService.sendMissedDoseAlert(
          caretaker,
          medicationLog.user,
          medicationLog.medicine,
          medicationLog.scheduledTime
        );
      }

      console.log(
        `Missed dose handled for ${user.email} - ${medicationLog.medicine.name}`
      );
    } catch (error) {
      console.error("Error handling missed dose:", error);
    }
  }

  // Schedule daily medication logs
  async scheduleDaily() {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const nextDay = new Date(tomorrow);
      nextDay.setDate(nextDay.getDate() + 1);

      // Find active medicines for tomorrow
      const activeMedicines = await Medicine.find({
        isActive: true,
        startDate: { $lte: tomorrow },
        endDate: { $gte: tomorrow },
      });

      const logsToCreate = [];

      for (const medicine of activeMedicines) {
        for (const time of medicine.frequency.specificTimes) {
          const [hours, minutes] = time.split(":");
          const scheduledTime = new Date(tomorrow);
          scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

          // Check if log already exists
          const existingLog = await MedicationLog.findOne({
            user: medicine.user,
            medicine: medicine._id,
            scheduledTime,
          });

          if (!existingLog) {
            logsToCreate.push({
              user: medicine.user,
              medicine: medicine._id,
              scheduledTime,
              status: "pending",
            });
          }
        }
      }

      if (logsToCreate.length > 0) {
        await MedicationLog.insertMany(logsToCreate);
        console.log(
          `Created ${logsToCreate.length} medication logs for tomorrow`
        );
      }
    } catch (error) {
      console.error("Error scheduling daily logs:", error);
    }
  }
}

module.exports = new ReminderService();
