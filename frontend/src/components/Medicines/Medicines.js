import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { medicineAPI } from "../../services/api";
import Button from "../Common/Button";
import Table from "../Common/Table";

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const response = await medicineAPI.getAll();
      setMedicines(response.data.medicines);
    } catch (error) {
      console.error("Error fetching medicines:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      try {
        await medicineAPI.delete(id);
        fetchMedicines();
      } catch (error) {
        console.error("Error deleting medicine:", error);
      }
    }
  };

  const headers = [
    "Name",
    "Dosage",
    "Frequency",
    "Condition",
    "Start Date",
    "End Date",
    "Actions",
  ];

  const renderRow = (medicine, index) => (
    <tr key={medicine._id}>
      <td className="px-4 py-2 border-b">{medicine.name}</td>
      <td className="px-4 py-2 border-b">
        {medicine.dosage.amount} {medicine.dosage.unit}
      </td>
      <td className="px-4 py-2 border-b">
        {medicine.frequency.timesPerDay}x daily
      </td>
      <td className="px-4 py-2 border-b">{medicine.medicalCondition}</td>
      <td className="px-4 py-2 border-b">
        {new Date(medicine.startDate).toLocaleDateString()}
      </td>
      <td className="px-4 py-2 border-b">
        {new Date(medicine.endDate).toLocaleDateString()}
      </td>
      <td className="px-4 py-2 border-b">
        <div className="space-x-2">
          <Link to={`/medicines/${medicine._id}`}>
            <Button>View</Button>
          </Link>
          <Link to={`/medicines/${medicine._id}/edit`}>
            <Button>Edit</Button>
          </Link>
          <Button onClick={() => handleDelete(medicine._id)}>Delete</Button>
        </div>
      </td>
    </tr>
  );

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl">My Medicines</h1>
        <Link to="/medicines/add">
          <Button>Add New Medicine</Button>
        </Link>
      </div>

      {medicines.length > 0 ? (
        <Table headers={headers} data={medicines} renderRow={renderRow} />
      ) : (
        <div className="text-center py-12">
          <p className="text-lg mb-4">No medicines found</p>
          <Link to="/medicines/add">
            <Button>Add Your First Medicine</Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Medicines;
