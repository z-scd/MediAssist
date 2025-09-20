import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { adminAPI } from "../../services/api";
import Button from "../Common/Button";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="border p-6">
          <h3 className="text-lg mb-2">Total Users</h3>
          <div className="text-3xl">{stats?.totalUsers || 0}</div>
        </div>

        <div className="border p-6">
          <h3 className="text-lg mb-2">Total Caretakers</h3>
          <div className="text-3xl">{stats?.totalCaretakers || 0}</div>
        </div>

        <div className="border p-6">
          <h3 className="text-lg mb-2">Active Medicines</h3>
          <div className="text-3xl">{stats?.activeMedicines || 0}</div>
        </div>

        <div className="border p-6">
          <h3 className="text-lg mb-2">Today's Doses</h3>
          <div className="text-3xl">{stats?.todaysDoses || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="border p-6">
          <h2 className="text-xl mb-4">Quick Actions</h2>
          <div className="space-y-4">
            <Link to="/admin/users" className="block">
              <Button className="w-full">Manage Users</Button>
            </Link>
            <Link to="/admin/medicines" className="block">
              <Button className="w-full">Manage Medicines</Button>
            </Link>
            <Button
              className="w-full"
              onClick={async () => {
                try {
                  const response = await adminAPI.exportUsers();
                  const blob = new Blob(
                    [JSON.stringify(response.data, null, 2)],
                    {
                      type: "application/json",
                    }
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "users-export.json";
                  a.click();
                } catch (error) {
                  console.error("Export failed:", error);
                }
              }}
            >
              Export Users Data
            </Button>
          </div>
        </div>

        <div className="border p-6">
          <h2 className="text-xl mb-4">System Health</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Missed Doses Today:</span>
              <span className="font-medium">{stats?.missedDoses || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Adherence Rate:</span>
              <span className="font-medium">
                {stats?.todaysDoses > 0
                  ? Math.round(
                      ((stats.todaysDoses - stats.missedDoses) /
                        stats.todaysDoses) *
                        100
                    )
                  : 0}
                %
              </span>
            </div>
            <div className="flex justify-between">
              <span>System Status:</span>
              <span className="font-medium text-green-600">Healthy</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl mb-4">Registration Trend (Last 30 Days)</h2>
        <div className="border p-6">
          {stats?.registrationTrend?.length > 0 ? (
            <div className="space-y-2">
              {stats.registrationTrend.slice(-7).map((day) => (
                <div key={day._id} className="flex justify-between py-1">
                  <span>{day._id}</span>
                  <span>{day.count} new users</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No registration data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
