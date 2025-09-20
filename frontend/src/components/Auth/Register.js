import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import Input from "../Common/Input";
import Button from "../Common/Button";
import Select from "../Common/Select";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const { register: registerUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const roleOptions = [
    { value: "user", label: "User" },
    { value: "caretaker", label: "Caretaker" },
  ];

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      await registerUser(data);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full p-8 text-center">
          <h2 className="text-3xl mb-4">Registration Successful!</h2>
          <p className="mb-4">
            Please check your email and phone for verification instructions.
          </p>
          <Link to="/login" className="block">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center ">
      <div className="max-w-md w-full p-8">
        <h2 className="text-center text-3xl mb-8">Create your account</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <Input
            label="First Name"
            name="firstName"
            register={register}
            error={errors.firstName?.message}
          />

          <Input
            label="Last Name"
            name="lastName"
            register={register}
            error={errors.lastName?.message}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            register={register}
            error={errors.email?.message}
          />

          <Input
            label="Phone Number"
            name="phone"
            type="tel"
            register={register}
            error={errors.phone?.message}
          />

          <Select
            label="Role"
            name="role"
            options={roleOptions}
            register={register}
            error={errors.role?.message}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            register={register}
            error={errors.password?.message}
          />

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            register={register}
            error={errors.confirmPassword?.message}
          />

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account..." : "Sign up"}
          </Button>

          <div className="text-center">
            <Link to="/login">Already have an account? Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
