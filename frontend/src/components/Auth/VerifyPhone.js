import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { authAPI } from "../../services/api";
import Input from "../Common/Input";
import Button from "../Common/Button";

const VerifyPhone = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  // Watch phone number input for real-time validation
  const phoneNumber = watch("phone");

  // Phone number validation schema
  const phoneValidation = {
    required: "Phone number is required",
    pattern: {
      value: /^[\+]?[1-9][\d]{0,15}$/, // Basic international format
      message: "Please enter a valid phone number (e.g., +880190494XXXX)",
    },
    validate: {
      validFormat: (value) => {
        const cleaned = value.replace(/\D/g, "");
        // Check for Bangladesh numbers (common pattern)
        if (cleaned.startsWith("8801") && cleaned.length === 13) return true;
        // Check for Indian numbers
        if (cleaned.startsWith("91") && cleaned.length === 12) return true;
        // Add more patterns as needed
        return "Please enter a valid mobile number";
      },
    },
  };

  // Format phone number to E.164 format
  const formatPhoneNumber = (phone) => {
    if (!phone) return phone;

    // Remove all non-digits
    let cleaned = phone.replace(/\D/g, "");

    // Handle different input patterns
    if (cleaned.startsWith("1") && cleaned.length === 11) {
      // Bangladesh: 0190... -> +880190...
      cleaned = "88" + cleaned;
    } else if (cleaned.length === 10 && !cleaned.startsWith("0")) {
      // India: 90494XXXXX -> +9190494XXXXX
      cleaned = "91" + cleaned;
    } else if (cleaned.startsWith("880") && cleaned.length === 13) {
      // Already has country code, just clean it
      cleaned = cleaned;
    }

    // Return formatted number
    return "+" + cleaned;
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");

    try {
      // Format phone number before sending
      const formattedData = {
        ...data,
        phone: formatPhoneNumber(data.phone),
      };

      console.log("Sending formatted data:", formattedData); // Debug log

      await authAPI.verifyPhone(formattedData);
      setSuccess(true);
    } catch (err) {
      console.error("Verification error:", err); // Debug log
      setError(
        err.response?.data?.message ||
          "Verification failed. Please check your phone number format."
      );
    } finally {
      setLoading(false);
    }
  };

  // Format phone number for display (with spaces for readability)
  const displayPhoneNumber = (phone) => {
    if (!phone) return phone;
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 13 && cleaned.startsWith("8801")) {
      // Bangladesh format: +880 190 494 XXXX
      return `+880 ${cleaned.slice(3, 6)} ${cleaned.slice(
        6,
        9
      )} ${cleaned.slice(9)}`;
    } else if (cleaned.length === 12 && cleaned.startsWith("91")) {
      // India format: +91 904 94X XXX
      return `+91 ${cleaned.slice(2, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(
        7
      )}`;
    }
    return phone;
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full p-8 text-center">
          <h2 className="text-3xl mb-4">Phone Verified!</h2>
          <p>Your phone number has been verified successfully.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full p-8">
        <h2 className="text-center text-3xl mb-4">Verify Your Phone</h2>
        <p className="text-center mb-8">
          Enter the OTP sent to your phone number
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              register={register("phone", phoneValidation)}
              error={errors.phone?.message}
              placeholder="+880190494XXXX or 0190494XXXX"
              value={displayPhoneNumber(phoneNumber)}
            />
            {phoneNumber && (
              <p className="text-sm text-gray-600 mt-1">
                Formatted as:{" "}
                <code className="bg-gray-100 px-1 py-0.5 rounded">
                  {formatPhoneNumber(phoneNumber)}
                </code>
              </p>
            )}
          </div>

          <Input
            label="OTP"
            name="otp"
            type="text"
            maxLength={6}
            register={register("otp", {
              required: "OTP is required",
              pattern: {
                value: /^\d{6}$/,
                message: "Please enter a valid 6-digit OTP",
              },
            })}
            error={errors.otp?.message}
            placeholder="Enter 6-digit OTP"
          />

          <Button
            type="submit"
            disabled={loading || !phoneNumber}
            className="w-full"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>

          {/* Helper text */}
          <div className="text-xs text-gray-500 text-center">
            <p>Examples:</p>
            <p>• Bangladesh: +880190494XXXX or 0190494XXXX</p>
            <p>• India: +9190494XXXXX or 90494XXXXX</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerifyPhone;
