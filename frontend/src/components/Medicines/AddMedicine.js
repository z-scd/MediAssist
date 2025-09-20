import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { medicineAPI } from "../../services/api";
import Input from "../Common/Input";
import Button from "../Common/Button";
import Select from "../Common/Select";

const AddMedicine = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const timesPerDay = watch("frequency.timesPerDay");

  const dosageUnits = [
    { value: "mg", label: "mg" },
    { value: "ml", label: "ml" },
    { value: "tablets", label: "tablets" },
    { value: "capsules", label: "capsules" },
    { value: "drops", label: "drops" },
    { value: "teaspoons", label: "teaspoons" },
  ];

  const generateTimeSlots = (times) => {
    const slots = [];
    if (times <= 0) return slots;

    const hoursInDay = 24;
    const interval = hoursInDay / times;

    for (let i = 0; i < times; i++) {
      const hour = Math.floor(i * interval + 8) % 24;
      const timeString = `${hour.toString().padStart(2, "0")}:00`;
      slots.push(timeString);
    }

    return slots;
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");

    try {
      const specificTimes = generateTimeSlots(
        parseInt(data.frequency.timesPerDay)
      );

      const medicineData = {
        ...data,
        frequency: {
          timesPerDay: parseInt(data.frequency.timesPerDay),
          specificTimes,
        },
        dosage: {
          amount: parseFloat(data.dosage.amount),
          unit: data.dosage.unit,
        },
      };

      await medicineAPI.create(medicineData);
      navigate("/medicines");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add medicine");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl mb-8">Add New Medicine</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && <div className="text-red-600 text-sm">{error}</div>}

        <Input
          label="Medicine Name"
          name="name"
          register={register}
          error={errors.name?.message}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Dosage Amount"
            name="dosage.amount"
            type="number"
            step="0.1"
            register={register}
            error={errors.dosage?.amount?.message}
          />

          <Select
            label="Dosage Unit"
            name="dosage.unit"
            options={dosageUnits}
            register={register}
            error={errors.dosage?.unit?.message}
          />
        </div>

        <Input
          label="Times Per Day"
          name="frequency.timesPerDay"
          type="number"
          min="1"
          max="24"
          register={register}
          error={errors.frequency?.timesPerDay?.message}
        />

        {timesPerDay && (
          <div>
            <label className="block mb-2">Suggested Times</label>
            <div className="text-sm">
              {generateTimeSlots(parseInt(timesPerDay)).join(", ")}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Start Date"
            name="startDate"
            type="date"
            register={register}
            error={errors.startDate?.message}
          />

          <Input
            label="End Date"
            name="endDate"
            type="date"
            register={register}
            error={errors.endDate?.message}
          />
        </div>

        <Input
          label="Medical Condition"
          name="medicalCondition"
          register={register}
          error={errors.medicalCondition?.message}
        />

        <div>
          <label className="block mb-1">Instructions</label>
          <textarea
            className="w-full px-3 py-2 border"
            rows={4}
            {...register("instructions")}
          />
          {errors.instructions && (
            <p className="text-red-600 text-sm mt-1">
              {errors.instructions.message}
            </p>
          )}
        </div>

        <div className="space-x-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Medicine"}
          </Button>
          <Button type="button" onClick={() => navigate("/medicines")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicine;
