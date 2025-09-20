const twilio = require("twilio");

class SMSService {
  constructor() {
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      this.client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
    }
  }

  async sendOTP(phone, otp) {
    if (!this.client) {
      console.log(`SMS Service not configured. OTP for ${phone}: ${otp}`);
      return;
    }

    try {
      const message = await this.client.messages.create({
        body: `Your Medicine App verification code is: ${otp}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });

      return message;
    } catch (error) {
      console.error("SMS Error:", error);
      throw error;
    }
  }

  async sendMedicationReminder(phone, medicineName, dosage) {
    if (!this.client) {
      console.log(
        `SMS Service not configured. Reminder for ${phone}: Take ${medicineName}`
      );
      return;
    }

    try {
      const message = await this.client.messages.create({
        body: `🕐 Medication Reminder: Time to take your ${medicineName} (${dosage.amount} ${dosage.unit})`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone,
      });

      return message;
    } catch (error) {
      console.error("SMS Error:", error);
      throw error;
    }
  }
}

module.exports = new SMSService();
