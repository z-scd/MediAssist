const { body } = require("express-validator");

const userValidators = {
  register: [
    body("firstName").notEmpty().withMessage("First name is required").trim(),
    body("lastName").notEmpty().withMessage("Last name is required").trim(),
    body("email")
      .isEmail()
      .withMessage("Please provide a valid email")
      .normalizeEmail(),
    body("phone")
      .isMobilePhone()
      .withMessage("Please provide a valid phone number"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage(
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
  ],

  login: [
    body("email")
      .isEmail()
      .withMessage("Please provide a valid email")
      .normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],

  updateProfile: [
    body("firstName")
      .optional()
      .notEmpty()
      .withMessage("First name cannot be empty")
      .trim(),
    body("lastName")
      .optional()
      .notEmpty()
      .withMessage("Last name cannot be empty")
      .trim(),
    body("phone")
      .optional()
      .isMobilePhone()
      .withMessage("Please provide a valid phone number"),
  ],
};

const medicineValidators = {
  create: [
    body("name").notEmpty().withMessage("Medicine name is required").trim(),
    body("dosage.amount")
      .isFloat({ min: 0.1 })
      .withMessage("Dosage amount must be a positive number"),
    body("dosage.unit")
      .isIn(["mg", "ml", "tablets", "capsules", "drops", "teaspoons"])
      .withMessage("Invalid dosage unit"),
    body("frequency.timesPerDay")
      .isInt({ min: 1, max: 24 })
      .withMessage("Times per day must be between 1 and 24"),
    body("frequency.specificTimes")
      .isArray({ min: 1 })
      .withMessage("At least one specific time is required"),
    body("startDate")
      .isISO8601()
      .withMessage("Start date must be a valid date"),
    body("endDate")
      .isISO8601()
      .withMessage("End date must be a valid date")
      .custom((endDate, { req }) => {
        if (new Date(endDate) <= new Date(req.body.startDate)) {
          throw new Error("End date must be after start date");
        }
        return true;
      }),
    body("medicalCondition")
      .notEmpty()
      .withMessage("Medical condition is required")
      .trim(),
    body("instructions")
      .notEmpty()
      .withMessage("Instructions are required")
      .trim(),
  ],

  update: [
    body("name")
      .optional()
      .notEmpty()
      .withMessage("Medicine name cannot be empty")
      .trim(),
    body("dosage.amount")
      .optional()
      .isFloat({ min: 0.1 })
      .withMessage("Dosage amount must be a positive number"),
    body("dosage.unit")
      .optional()
      .isIn(["mg", "ml", "tablets", "capsules", "drops", "teaspoons"])
      .withMessage("Invalid dosage unit"),
    body("frequency.timesPerDay")
      .optional()
      .isInt({ min: 1, max: 24 })
      .withMessage("Times per day must be between 1 and 24"),
    body("medicalCondition")
      .optional()
      .notEmpty()
      .withMessage("Medical condition cannot be empty")
      .trim(),
    body("instructions")
      .optional()
      .notEmpty()
      .withMessage("Instructions cannot be empty")
      .trim(),
  ],
};

module.exports = {
  userValidators,
  medicineValidators,
};
