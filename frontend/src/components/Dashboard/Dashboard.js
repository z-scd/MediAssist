import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { userAPI, medicineAPI } from "../../services/api";
import Button from "../Common/Button";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await userAPI.getDashboard();
        setDashboardData(response.data.dashboard);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleMedicationLog = async (medicineId, status) => {
    try {
      await medicineAPI.logMedication(medicineId, { status });
      const response = await userAPI.getDashboard();
      setDashboardData(response.data.dashboard);
    } catch (error) {
      console.error("Error logging medication:", error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="border p-6">
          <h3 className="text-lg mb-2">Active Medicines</h3>
          <div className="text-3xl">{dashboardData?.activeMedicines || 0}</div>
        </div>

        <div className="border p-6">
          <h3 className="text-lg mb-2">Today's Doses</h3>
          <div className="text-3xl">
            {dashboardData?.todaysSchedule?.length || 0}
          </div>
        </div>

        <div className="border p-6">
          <h3 className="text-lg mb-2">Adherence Rate</h3>
          <div className="text-3xl">
            {dashboardData?.adherenceStats
              ? Math.round(
                  ((dashboardData.adherenceStats.find((s) => s._id === "taken")
                    ?.count || 0) /
                    dashboardData.adherenceStats.reduce(
                      (sum, s) => sum + s.count,
                      0
                    )) *
                    100
                ) + "%"
              : "0%"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl">Today's Schedule</h2>
            <Link to="/medicines/add">
              <Button>Add Medicine</Button>
            </Link>
          </div>
          <div className="border">
            {dashboardData?.todaysSchedule?.length > 0 ? (
              <div>
                {dashboardData.todaysSchedule.map((log) => (
                  <div
                    key={log._id}
                    className="p-4 border-b flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium">{log.medicine?.name}</div>
                      <div className="text-sm">
                        {log.medicine?.dosage?.amount}{" "}
                        {log.medicine?.dosage?.unit}
                      </div>
                      <div className="text-sm">
                        {new Date(log.scheduledTime).toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="space-x-2">
                      {log.status === "pending" && (
                        <>
                          <Button
                            onClick={() =>
                              handleMedicationLog(log.medicine._id, "taken")
                            }
                          >
                            Taken
                          </Button>
                          <Button
                            onClick={() =>
                              handleMedicationLog(log.medicine._id, "skipped")
                            }
                          >
                            Skip
                          </Button>
                        </>
                      )}
                      {log.status !== "pending" && (
                        <span className="px-2 py-1 border">
                          {log.status.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                No medications scheduled for today
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl mb-4">Upcoming Medicine Endings</h2>
          <div className="border">
            {dashboardData?.upcomingEnding?.length > 0 ? (
              <div>
                {dashboardData.upcomingEnding.map((medicine) => (
                  <div key={medicine._id} className="p-4 border-b">
                    <div className="font-medium">{medicine.name}</div>
                    <div className="text-sm">
                      Ends on: {new Date(medicine.endDate).toLocaleDateString()}
                    </div>
                    <div className="text-sm">{medicine.medicalCondition}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">No medicines ending soon</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
