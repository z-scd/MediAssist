const nodemailer = require("nodemailer");

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendVerificationEmail(email, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;

    const mailOptions = {
      from: process.env.FROM_EMAIL || "noreply@medicineapp.com",
      to: email,
      subject: "Verify Your Email - Medicine Management App",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Welcome to Medicine Management App!</h2>
          <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Verify Email
            </a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p><a href="${verificationUrl}">${verificationUrl}</a></p>
          <p>This link will expire in 24 hours.</p>
        </div>
      `,
    };

    return await this.transporter.sendMail(mailOptions);
  }

  async sendMedicationReminder(user, medicine, scheduledTime) {
    const mailOptions = {
      from: process.env.FROM_EMAIL || "noreply@medicineapp.com",
      to: user.email,
      subject: `Medication Reminder: ${medicine.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>🕐 Medication Reminder</h2>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>${medicine.name}</h3>
            <p><strong>Dosage:</strong> ${medicine.dosage.amount} ${
        medicine.dosage.unit
      }</p>
            <p><strong>Instructions:</strong> ${medicine.instructions}</p>
            <p><strong>Scheduled Time:</strong> ${scheduledTime.toLocaleString()}</p>
            <p><strong>Medical Condition:</strong> ${
              medicine.medicalCondition
            }</p>
          </div>
          <p>Don't forget to take your medication as prescribed by your doctor.</p>
          <p>If you've already taken this medication, you can ignore this reminder.</p>
        </div>
      `,
    };

    try {
      console.log("Attempting to send medication reminder email...");
      const info = await this.transporter.sendMail(mailOptions);
      console.log("Medication reminder email sent: %s", info.messageId);
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
      return info;
    } catch (error) {
      console.error("Error sending medication reminder email:", error);
      throw error;
    }
  }

  async sendMissedDoseAlert(caretaker, patient, medicine, scheduledTime) {
    const mailOptions = {
      from: process.env.FROM_EMAIL || "noreply@medicineapp.com",
      to: caretaker.email,
      subject: `ALERT: ${patient.firstName} ${patient.lastName} missed medication`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc3545;">⚠️ Missed Medication Alert</h2>
          <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <p><strong>Patient:</strong> ${patient.firstName} ${
        patient.lastName
      }</p>
            <p><strong>Contact:</strong> ${patient.email} | ${patient.phone}</p>
            <hr>
            <h3>${medicine.name}</h3>
            <p><strong>Dosage:</strong> ${medicine.dosage.amount} ${
        medicine.dosage.unit
      }</p>
            <p><strong>Scheduled Time:</strong> ${scheduledTime.toLocaleString()}</p>
            <p><strong>Medical Condition:</strong> ${
              medicine.medicalCondition
            }</p>
          </div>
          <p>Please follow up with the patient to ensure they take their medication.</p>
        </div>
      `,
    };

    return await this.transporter.sendMail(mailOptions);
  }

  async sendPasswordReset(email, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const mailOptions = {
      from: process.env.FROM_EMAIL || "noreply@medicineapp.com",
      to: email,
      subject: "Password Reset - Medicine Management App",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Request</h2>
          <p>You requested a password reset. Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #dc3545; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>If you didn't request this, please ignore this email.</p>
          <p>This link will expire in 1 hour.</p>
        </div>
      `,
    };

    return await this.transporter.sendMail(mailOptions);
  }
}

module.exports = new EmailService();
