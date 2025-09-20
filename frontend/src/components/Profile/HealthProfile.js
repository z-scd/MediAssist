import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Input from "../Common/Input";
import Button from "../Common/Button";

const HealthProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, setValue } = useForm();

  useEffect(() => {
    if (user?.healthProfile) {
      const hp = user.healthProfile;
      setValue("allergies", hp.allergies?.join(", ") || "");
      setValue("chronicConditions", hp.chronicConditions?.join(", ") || "");
      setValue("emergencyContact.name", hp.emergencyContact?.name || "");
      setValue("emergencyContact.phone", hp.emergencyContact?.phone || "");
      setValue(
        "emergencyContact.relationship",
        hp.emergencyContact?.relationship || ""
      );
      setValue("doctorNotes", hp.doctorNotes?.join("\n") || "");
    }
  }, [user, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const healthProfileData = {
        allergies: data.allergies
          ? data.allergies.split(",").map((item) => item.trim())
          : [],
        chronicConditions: data.chronicConditions
          ? data.chronicConditions.split(",").map((item) => item.trim())
          : [],
        emergencyContact: {
          name: data.emergencyContact.name,
          phone: data.emergencyContact.phone,
          relationship: data.emergencyContact.relationship,
        },
        doctorNotes: data.doctorNotes
          ? data.doctorNotes.split("\n").filter((note) => note.trim())
          : [],
      };

      await userAPI.updateHealthProfile(healthProfileData);
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update health profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl mb-8">Health Profile</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && <div className="text-red-600 text-sm">{error}</div>}

        {success && (
          <div className="text-green-600 text-sm">
            Health profile updated successfully!
          </div>
        )}

        <Input
          label="Allergies (comma separated)"
          name="allergies"
          register={register}
          placeholder="e.g., Penicillin, Peanuts, Shellfish"
        />

        <Input
          label="Chronic Conditions (comma separated)"
          name="chronicConditions"
          register={register}
          placeholder="e.g., Diabetes, Hypertension, Asthma"
        />

        <div className="border p-4">
          <h3 className="text-lg mb-4">Emergency Contact</h3>

          <Input
            label="Name"
            name="emergencyContact.name"
            register={register}
          />

          <Input
            label="Phone"
            name="emergencyContact.phone"
            type="tel"
            register={register}
          />

          <Input
            label="Relationship"
            name="emergencyContact.relationship"
            register={register}
            placeholder="e.g., Spouse, Parent, Sibling"
          />
        </div>

        <div>
          <label className="block mb-1">Doctor's Notes (one per line)</label>
          <textarea
            className="w-full px-3 py-2 border"
            rows={6}
            {...register("doctorNotes")}
            placeholder="Enter doctor's notes, one per line"
          />
        </div>

        <div className="space-x-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Health Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default HealthProfile;
