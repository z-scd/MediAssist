import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { medicineAPI } from "../../services/api";
import Input from "../Common/Input";
import Button from "../Common/Button";
import Select from "../Common/Select";

const EditMedicine = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();

  const dosageUnits = [
    { value: "mg", label: "mg" },
    { value: "ml", label: "ml" },
    { value: "tablets", label: "tablets" },
    { value: "capsules", label: "capsules" },
    { value: "drops", label: "drops" },
    { value: "teaspoons", label: "teaspoons" },
  ];

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const response = await medicineAPI.getById(id);
        const medicine = response.data.medicine;

        setValue("name", medicine.name);
        setValue("dosage.amount", medicine.dosage.amount);
        setValue("dosage.unit", medicine.dosage.unit);
        setValue("frequency.timesPerDay", medicine.frequency.timesPerDay);
        setValue("startDate", medicine.startDate.split("T")[0]);
        setValue("endDate", medicine.endDate.split("T")[0]);
        setValue("medicalCondition", medicine.medicalCondition);
        setValue("instructions", medicine.instructions);
      } catch (err) {
        setError("Failed to fetch medicine details");
      } finally {
        setFetchLoading(false);
      }
    };

    fetchMedicine();
  }, [id, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");

    try {
      const medicineData = {
        ...data,
        frequency: {
          timesPerDay: parseInt(data.frequency.timesPerDay),
        },
        dosage: {
          amount: parseFloat(data.dosage.amount),
          unit: data.dosage.unit,
        },
      };

      await medicineAPI.update(id, medicineData);
      navigate(`/medicines/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update medicine");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl mb-8">Edit Medicine</h1>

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
            {loading ? "Updating..." : "Update Medicine"}
          </Button>
          <Button type="button" onClick={() => navigate(`/medicines/${id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditMedicine;
