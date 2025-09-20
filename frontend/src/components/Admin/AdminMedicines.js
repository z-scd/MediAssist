import React, { useState, useEffect } from "react";
import { adminAPI } from "../../services/api";
import Button from "../Common/Button";
import Table from "../Common/Table";
import Input from "../Common/Input";
import Select from "../Common/Select";

const AdminMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchMedicines();
  }, [currentPage, search, activeFilter]);

  const fetchMedicines = async () => {
    try {
      const response = await adminAPI.getMedicines({
        page: currentPage,
        search,
        isActive: activeFilter,
      });
      setMedicines(response.data.medicines);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Error fetching medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (medicineId, approved) => {
    try {
      await adminAPI.moderateMedicine(medicineId, { approved });
      fetchMedicines();
    } catch (error) {
      console.error("Error moderating medicine:", error);
    }
  };

  const activeOptions = [
    { value: "", label: "All Medicines" },
    { value: "true", label: "Active" },
    { value: "false", label: "Inactive" },
  ];

  const headers = [
    "Medicine",
    "User",
    "Dosage",
    "Condition",
    "Status",
    "Photo",
    "Actions",
  ];

  const renderRow = (medicine) => (
    <tr key={medicine._id}>
      <td className="px-4 py-2 border-b">
        <div className="font-medium">{medicine.name}</div>
        <div className="text-sm">{medicine.frequency.timesPerDay}x daily</div>
      </td>
      <td className="px-4 py-2 border-b">
        <div>
          {medicine.user?.firstName} {medicine.user?.lastName}
        </div>
        <div className="text-sm">{medicine.user?.email}</div>
      </td>
      <td className="px-4 py-2 border-b">
        {medicine.dosage.amount} {medicine.dosage.unit}
      </td>
      <td className="px-4 py-2 border-b">{medicine.medicalCondition}</td>
      <td className="px-4 py-2 border-b">
        <span
          className={`px-2 py-1 border text-xs ${
            medicine.isActive
              ? "border-green-500 text-green-700"
              : "border-red-500 text-red-700"
          }`}
        >
          {medicine.isActive ? "ACTIVE" : "INACTIVE"}
        </span>
      </td>
      <td className="px-4 py-2 border-b">
        {medicine.medicinePhoto ? (
          <div className="space-y-1">
            <img
              src={`${
                process.env.REACT_APP_API_URL || "http://localhost:5000"
              }${medicine.medicinePhoto}`}
              alt={medicine.name}
              className="w-12 h-12 object-cover"
            />
            <div className="space-x-1">
              <Button
                onClick={() => handleModerate(medicine._id, true)}
                className="text-xs"
              >
                Approve
              </Button>
              <Button
                onClick={() => handleModerate(medicine._id, false)}
                className="text-xs text-red-600"
              >
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <span className="text-sm">No photo</span>
        )}
      </td>
      <td className="px-4 py-2 border-b">
        <div className="space-y-1">
          <div className="text-xs">
            Start: {new Date(medicine.startDate).toLocaleDateString()}
          </div>
          <div className="text-xs">
            End: {new Date(medicine.endDate).toLocaleDateString()}
          </div>
        </div>
      </td>
    </tr>
  );

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">Medicine Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Input
          placeholder="Search medicines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          options={activeOptions}
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
          placeholder="Filter by status"
        />
      </div>

      <div className="mb-4 text-sm">
        Total medicines: {pagination.total || 0}
      </div>

      <Table headers={headers} data={medicines} renderRow={renderRow} />

      {pagination.pages > 1 && (
        <div className="flex justify-center space-x-2 mt-6">
          <Button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            First
          </Button>
          <Button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="px-4 py-2">
            Page {currentPage} of {pagination.pages}
          </span>
          <Button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === pagination.pages}
          >
            Next
          </Button>
          <Button
            onClick={() => setCurrentPage(pagination.pages)}
            disabled={currentPage === pagination.pages}
          >
            Last
          </Button>
        </div>
      )}

      <div className="mt-8 border p-6">
        <h2 className="text-xl mb-4">Moderation Guidelines</h2>
        <div className="space-y-2 text-sm">
          <div>• Review uploaded medicine photos for appropriateness</div>
          <div>
            • Approve photos that clearly show the medicine packaging or pills
          </div>
          <div>
            • Remove photos that are unclear, inappropriate, or not
            medicine-related
          </div>
          <div>• Monitor for any suspicious or duplicate entries</div>
        </div>
      </div>
    </div>
  );
};

export default AdminMedicines;
