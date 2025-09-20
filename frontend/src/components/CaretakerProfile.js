import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { userAPI } from "../services/api";
import LoadingSpinner from "./Common/LoadingSpinner";
import ErrorMessage from "./Common/ErrorMessage";

const CaretakerProfile = () => {
  const { id } = useParams();
  const [caretaker, setCaretaker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    console.log("CaretakerProfile component mounted for ID:", id);
    const fetchCaretaker = async () => {
      try {
        const data = await userAPI.getUserById(id);
        console.log("Successfully fetched caretaker data for ID:", id, data);
        setCaretaker(data);
        if (data.profilePhoto) {
          const imageUrl = data.profilePhoto.replace("/api", "");
          console.log("CaretakerProfile.js: profilePhoto path:", data.profilePhoto);
          console.log("CaretakerProfile.js: Constructed image src:", imageUrl);
        }
      } catch (error) {
        console.error("Error fetching caretaker profile:", error);
        setError("Failed to load caretaker profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchCaretaker();
  }, [id]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (!caretaker) {
    return <ErrorMessage message="Caretaker not found." />;
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Caretaker Profile</h1>
      <div className="bg-white shadow-md rounded-lg p-6">
        {caretaker.profilePhoto && (
          <img
            src={`${
              (process.env.REACT_APP_API_URL || "http://localhost:5000").replace("/api", "")
            }${caretaker.profilePhoto}`}
            alt={`${caretaker.firstName} ${caretaker.lastName}`}
            className="w-32 h-32 object-cover rounded-full mx-auto mb-4"
          />
        )}
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">
            {caretaker.firstName} {caretaker.lastName}
          </h2>
          <p className="text-gray-600 mb-4">{caretaker.email}</p>
        </div>

        <div className="mt-6 border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
          <p className="mb-2">
            <span className="font-medium">Phone:</span> {caretaker.phone || "N/A"}
          </p>
          <p className="mb-2">
            <span className="font-medium">Address:</span> {caretaker.address || "N/A"}
          </p>
        </div>

        {caretaker.healthProfile && (
          <div className="mt-6 border-t pt-6">
            <h3 className="text-xl font-semibold mb-4">Health Profile</h3>
            <p className="mb-2">
              <span className="font-medium">Allergies:</span>
              {caretaker.healthProfile.allergies &&
              caretaker.healthProfile.allergies.length > 0
                ? caretaker.healthProfile.allergies.join(", ")
                : "N/A"}
            </p>
            <p className="mb-2">
              <span className="font-medium">Chronic Conditions:</span>
              {caretaker.healthProfile.chronicConditions &&
              caretaker.healthProfile.chronicConditions.length > 0
                ? caretaker.healthProfile.chronicConditions.join(", ")
                : "N/A"}
            </p>
            {caretaker.healthProfile.emergencyContact && (
              <div className="mt-4">
                <h4 className="font-medium">Emergency Contact:</h4>
                <p>
                  Name: {caretaker.healthProfile.emergencyContact.name || "N/A"}
                </p>
                <p>
                  Phone: {caretaker.healthProfile.emergencyContact.phone || "N/A"}
                </p>
                <p>
                  Relationship: {
                    caretaker.healthProfile.emergencyContact.relationship || "N/A"
                  }
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">Other Details</h3>
          <p className="mb-2">
            <span className="font-medium">Role:</span> {caretaker.role}
          </p>
          <p className="mb-2">
            <span className="font-medium">Joined:</span>{" "}
            {new Date(caretaker.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CaretakerProfile;