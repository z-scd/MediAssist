import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { medicineAPI } from "../../services/api";
import Button from "../Common/Button";

const MedicineDetail = () => {
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoFile, setPhotoFile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMedicineDetails();
    fetchMedicineHistory();
  }, [id]);

  const fetchMedicineDetails = async () => {
    try {
      const response = await medicineAPI.getById(id);
      setMedicine(response.data.medicine);
    } catch (error) {
      console.error("Error fetching medicine:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicineHistory = async () => {
    try {
      const response = await medicineAPI.getHistory(id, { limit: 10 });
      setHistory(response.data.history);
    } catch (error) {
      console.error("Error fetching history:", error);
    }
  };

  const handlePhotoUpload = async () => {
    if (!photoFile) return;

    const formData = new FormData();
    formData.append("medicinePhoto", photoFile);

    try {
      await medicineAPI.uploadPhoto(id, formData);
      fetchMedicineDetails();
      setPhotoFile(null);
    } catch (error) {
      console.error("Error uploading photo:", error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      try {
        await medicineAPI.delete(id);
        navigate("/medicines");
      } catch (error) {
        console.error("Error deleting medicine:", error);
      }
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!medicine) return <div className="p-8">Medicine not found</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl">{medicine.name}</h1>
        <div className="space-x-2">
          <Link to={`/medicines/${id}/edit`}>
            <Button>Edit</Button>
          </Link>
          <Button onClick={handleDelete}>Delete</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="border p-6 mb-6">
            <h2 className="text-xl mb-4">Medicine Information</h2>

            <div className="space-y-3">
              <div>
                <strong>Dosage:</strong> {medicine.dosage.amount}{" "}
                {medicine.dosage.unit}
              </div>
              <div>
                <strong>Frequency:</strong> {medicine.frequency.timesPerDay}{" "}
                times per day
              </div>
              <div>
                <strong>Times:</strong>{" "}
                {medicine.frequency.specificTimes?.join(", ")}
              </div>
              <div>
                <strong>Start Date:</strong>{" "}
                {new Date(medicine.startDate).toLocaleDateString()}
              </div>
              <div>
                <strong>End Date:</strong>{" "}
                {new Date(medicine.endDate).toLocaleDateString()}
              </div>
              <div>
                <strong>Medical Condition:</strong> {medicine.medicalCondition}
              </div>
              <div>
                <strong>Instructions:</strong> {medicine.instructions}
              </div>
            </div>
          </div>

          <div className="border p-6">
            <h3 className="text-lg mb-4">Medicine Photo</h3>

            {medicine.medicinePhoto ? (
              <img
                src={`${
                  process.env.REACT_APP_API_URL || "http://localhost:5000"
                }${medicine.medicinePhoto}`}
                alt={medicine.name}
                className="max-w-xs mb-4"
              />
            ) : (
              <p className="mb-4">No photo uploaded</p>
            )}

            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files[0])}
                className="border p-2"
              />
              <Button onClick={handlePhotoUpload} disabled={!photoFile}>
                Upload Photo
              </Button>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl mb-4">Recent History</h2>
          <div className="border">
            {history.length > 0 ? (
              <div>
                {history.map((log) => (
                  <div key={log._id} className="p-4 border-b">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">
                          {new Date(log.scheduledTime).toLocaleString()}
                        </div>
                        <div className="text-sm">Status: {log.status}</div>
                        {log.notes && (
                          <div className="text-sm">Notes: {log.notes}</div>
                        )}
                      </div>
                      <span
                        className={`px-2 py-1 border text-xs ${
                          log.status === "taken"
                            ? "border-green-500"
                            : log.status === "missed"
                            ? "border-red-500"
                            : "border-gray-500"
                        }`}
                      >
                        {log.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">No history available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicineDetail;
