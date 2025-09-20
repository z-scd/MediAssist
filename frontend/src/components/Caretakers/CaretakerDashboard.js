import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { caretakerAPI } from "../../services/api";
import Button from "../Common/Button";

const CaretakerDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [missedDoses, setMissedDoses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [patientsResponse, missedDosesResponse] = await Promise.all([
        caretakerAPI.getPatients(),
        caretakerAPI.getMissedDoses(),
      ]);

      setPatients(patientsResponse.data.patients);
      setMissedDoses(missedDosesResponse.data.missedDoses);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">Caretaker Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl mb-4">My Patients</h2>
          <div className="border">
            {patients.length > 0 ? (
              <div>
                {patients.map((patient) => (
                  <div
                    key={patient._id}
                    className="p-4 border-b flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium">
                        {patient.firstName} {patient.lastName}
                      </div>
                      <div className="text-sm">{patient.email}</div>
                      <div className="text-sm">{patient.phone}</div>
                    </div>
                    <Link to={`/patients/${patient._id}`}>
                      <Button>View Details</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">No patients assigned</div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl mb-4">Recent Missed Doses</h2>
          <div className="border">
            {missedDoses.length > 0 ? (
              <div>
                {missedDoses.slice(0, 10).map((dose) => (
                  <div key={dose._id} className="p-4 border-b">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">
                          {dose.user?.firstName} {dose.user?.lastName}
                        </div>
                        <div className="text-sm">
                          Medicine: {dose.medicine?.name}
                        </div>
                        <div className="text-sm">
                          Scheduled:{" "}
                          {new Date(dose.scheduledTime).toLocaleString()}
                        </div>
                      </div>
                      <span className="px-2 py-1 border border-red-500 text-red-700 text-xs">
                        MISSED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">No missed doses today</div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl mb-4">Quick Stats</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border p-6">
            <h3 className="text-lg mb-2">Total Patients</h3>
            <div className="text-3xl">{patients.length}</div>
          </div>

          <div className="border p-6">
            <h3 className="text-lg mb-2">Missed Doses Today</h3>
            <div className="text-3xl">{missedDoses.length}</div>
          </div>

          <div className="border p-6">
            <h3 className="text-lg mb-2">Alerts</h3>
            <div className="text-3xl">
              {
                missedDoses.filter(
                  (dose) =>
                    new Date(dose.scheduledTime).toDateString() ===
                    new Date().toDateString()
                ).length
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaretakerDashboard;
