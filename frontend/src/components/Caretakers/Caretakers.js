import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { userAPI } from "../../services/api";
import Input from "../Common/Input";
import Button from "../Common/Button";
import Modal from "../Common/Modal";
import Select from "../Common/Select";
import { useNavigate } from "react-router-dom";

const Caretakers = () => {
  const [caretakers, setCaretakers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addingCaretaker, setAddingCaretaker] = useState(false);
  const [error, setError] = useState("");
  const [eligibleCaretakers, setEligibleCaretakers] = useState([]);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    fetchCaretakers();
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      fetchEligibleCaretakers();
    }
  }, [isModalOpen]);

  const fetchCaretakers = async () => {
    try {
      const response = await userAPI.getCaretakers();
      setCaretakers(response.data.caretakers);
    } catch (error) {
      console.error("Error fetching caretakers:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEligibleCaretakers = async () => {
    try {
      const response = await userAPI.getEligibleCaretakers();
      setEligibleCaretakers(response.data.caretakers);
    } catch (error) {
      console.error("Error fetching eligible caretakers:", error);
    }
  };

  const handleAddCaretaker = async (data) => {
    setAddingCaretaker(true);
    setError("");

    try {
      await userAPI.addCaretaker(data);
      fetchCaretakers();
      setIsModalOpen(false);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add caretaker");
    } finally {
      setAddingCaretaker(false);
    }
  };

  const handleCaretakerClick = (id) => {
    console.log(`Caretaker item clicked, navigating to profile for ID: ${id}`);
    navigate(`/caretakers/${id}`);
  };

  const handleRemoveCaretaker = async (caretakerId) => {
    console.log(`Attempting to remove caretaker with ID: ${caretakerId}`);
    try {
      await userAPI.removeCaretaker(caretakerId);
      console.log(`Caretaker with ID: ${caretakerId} removed successfully.`);
      fetchCaretakers();
    } catch (error) {
      console.error(`Error removing caretaker with ID: ${caretakerId}:`, error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl">My Caretakers</h1>
        <Button onClick={() => setIsModalOpen(true)}>Add Caretaker</Button>
      </div>

      {caretakers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {caretakers.map((caretaker) => (
            <div
              key={caretaker._id}
              className="border p-6 cursor-pointer hover:bg-gray-50"
              onClick={() => handleCaretakerClick(caretaker._id)}
            >
              {caretaker.profilePhoto && (
                <img
                  src={`${
                    process.env.REACT_APP_API_URL || "http://localhost:5000"
                  }${caretaker.profilePhoto}`}
                  alt={caretaker.firstName}
                  className="w-16 h-16 object-cover mb-4"
                />
              )}

              <h3 className="text-lg font-medium mb-2">
                {caretaker.firstName} {caretaker.lastName}
              </h3>

              <p className="text-sm mb-4">{caretaker.email}</p>

              <Button
                onClick={(e) => {
                  e.stopPropagation(); // Prevent the div's onClick from firing
                  handleRemoveCaretaker(caretaker._id);
                }}
                className="w-full"
              >
                Remove Caretaker
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-lg mb-4">No caretakers added yet</p>
          <Button onClick={() => setIsModalOpen(true)}>
            Add Your First Caretaker
          </Button>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Caretaker"
      >
        <form onSubmit={handleSubmit(handleAddCaretaker)} className="space-y-4">
          {error && <div className="text-red-600 text-sm">{error}</div>}

          <Select
            label="Select Caretaker"
            name="caretakerId"
            register={register}
            error={errors.caretakerId?.message}
            options={eligibleCaretakers.map((caretaker) => ({
              value: caretaker._id,
              label: `${caretaker.firstName} ${caretaker.lastName} (${caretaker.email})`,
            }))}
            placeholder="Select a caretaker"
          />

          <div className="flex space-x-4">
            <Button type="submit" disabled={addingCaretaker}>
              {addingCaretaker ? "Adding..." : "Add Caretaker"}
            </Button>
            <Button type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Caretakers;
