import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { caretakerAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import Button from "../Common/Button";
// import Input from "../Common/Input";
import Select from "../Common/Select";

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [notes, setNotes] = useState([]);
  const [adherence, setAdherence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchPatientData();
  }, [id]);

  useEffect(() => {
    if (activeTab === "schedule") {
      fetchSchedule();
    } else if (activeTab === "notes") {
      fetchNotes();
    } else if (activeTab === "adherence") {
      fetchAdherence();
    }
  }, [activeTab, selectedDate]);

  const fetchPatientData = async () => {
    try {
      const response = await caretakerAPI.getPatient(id);
      setPatient(response.data.patient);
    } catch (error) {
      console.error("Error fetching patient:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedule = async () => {
    try {
      const response = await caretakerAPI.getPatientSchedule(id, {
        date: selectedDate,
      });
      setSchedule(response.data.schedule);
    } catch (error) {
      console.error("Error fetching schedule:", error);
    }
  };

  const fetchNotes = async () => {
    try {
      const response = await caretakerAPI.getNotes(id);
      setNotes(response.data.notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };

  const fetchAdherence = async () => {
    try {
      const response = await caretakerAPI.getAdherence(id, { days: 30 });
      setAdherence(response.data.adherenceData);
    } catch (error) {
      console.error("Error fetching adherence:", error);
    }
  };

  const handleAddNote = async (data) => {
    try {
      await caretakerAPI.addNote(id, data);
      fetchNotes();
      reset();
    } catch (error) {
      console.error("Error adding note:", error);
    }
  };

  const sendReminder = async (logId) => {
    console.log("Attempting to send reminder for log ID:", logId);
    try {
      await caretakerAPI.sendReminder(id, logId);
      console.log("Reminder sent successfully for log ID:", logId);
      alert("Reminder sent successfully!");
      fetchPatientData(); // Refresh data to update log status if needed
    } catch (error) {
      console.error("Error sending reminder for log ID:", logId, error);
      alert("Failed to send reminder.");
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!patient) return <div className="p-8">Patient not found</div>;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "schedule", label: "Schedule" },
    { id: "notes", label: "Notes" },
    { id: "adherence", label: "Adherence" },
  ];

  const categoryOptions = [
    { value: "general", label: "General" },
    { value: "medication", label: "Medication" },
    { value: "health", label: "Health" },
    { value: "reminder", label: "Reminder" },
  ];

  const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">
          {patient.firstName} {patient.lastName}
        </h1>
        <p className="text-lg">
          {patient.email} | {patient.phone}
        </p>
      </div>

      <div className="border-b mb-6">
        <div className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-4 border-b-2 ${
                activeTab === tab.id ? "border-black" : "border-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border p-6">
            <h2 className="text-xl mb-4">Patient Information</h2>
            <div className="space-y-3">
              <div>
                <strong>Name:</strong> {patient.firstName} {patient.lastName}
              </div>
              <div>
                <strong>Email:</strong> {patient.email}
              </div>
              <div>
                <strong>Phone:</strong> {patient.phone}
              </div>
              <div>
                <strong>Role:</strong> {patient.role}
              </div>
              <div>
                <strong>Email Verified:</strong>{" "}
                {patient.isEmailVerified ? "Yes" : "No"}
              </div>
              <div>
                <strong>Phone Verified:</strong>{" "}
                {patient.isPhoneVerified ? "Yes" : "No"}
              </div>
            </div>
          </div>

          <div className="border p-6">
            <h2 className="text-xl mb-4">Health Profile</h2>
            <div className="space-y-3">
              <div>
                <strong>Allergies:</strong>{" "}
                {patient.healthProfile?.allergies?.join(", ") || "None listed"}
              </div>
              <div>
                <strong>Chronic Conditions:</strong>{" "}
                {patient.healthProfile?.chronicConditions?.join(", ") ||
                  "None listed"}
              </div>
              <div>
                <strong>Emergency Contact:</strong>{" "}
                {patient.healthProfile?.emergencyContact?.name ||
                  "Not provided"}
                {patient.healthProfile?.emergencyContact?.phone &&
                  ` (${patient.healthProfile.emergencyContact.phone})`}
              </div>
            </div>
          </div>

          <div className="border p-6">
            <h2 className="text-xl mb-4">Active Medicines</h2>
            {patient.medicines?.length > 0 ? (
              <div className="space-y-2">
                {patient.medicines.map((medicine) => (
                  <div key={medicine._id} className="border p-3">
                    <div className="font-medium">{medicine.name}</div>
                    <div className="text-sm">
                      {medicine.dosage.amount} {medicine.dosage.unit}
                    </div>
                    <div className="text-sm">
                      {medicine.frequency.timesPerDay}x daily
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No active medicines</p>
            )}
          </div>

          <div className="border p-6">
            <h2 className="text-xl mb-4">Recent Logs</h2>
            {patient.recentLogs?.length > 0 ? (
              <div className="space-y-2">
                {patient.recentLogs.slice(0, 5).map((log) => (
                  <div key={log._id} className="border p-3">
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">{log.medicine?.name}</div>
                        <div className="text-sm">
                          {new Date(log.scheduledTime).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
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
                        {log.status === "pending" && (
                          <Button
                            onClick={() => sendReminder(log._id)}
                            small
                            variant="secondary"
                          >
                            Send Reminder
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}\
              </div>
            ) : (
              <p>No recent logs</p>
            )}
          </div>
        </div>
      )}

      {activeTab === "schedule" && (
        <div>
          <div className="mb-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border px-3 py-2"
            />
          </div>

          <div className="border">
            {schedule.length > 0 ? (
              <div>
                {schedule.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 border-b flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium">{item.medicine?.name}</div>
                      <div className="text-sm">
                        {item.medicine?.dosage?.amount}{" "}
                        {item.medicine?.dosage?.unit}
                      </div>
                      <div className="text-sm">
                        {new Date(item.scheduledTime).toLocaleTimeString()}
                      </div>
                      <div className="text-sm">
                        {item.medicine?.instructions}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 border text-xs ${
                        item.status === "taken"
                          ? "border-green-500"
                          : item.status === "missed"
                          ? "border-red-500"
                          : item.status === "pending"
                          ? "border-yellow-500"
                          : "border-gray-500"
                      }`}
                    >
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                No medications scheduled for this date
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "notes" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl mb-4">Add New Note</h2>
            <form onSubmit={handleSubmit(handleAddNote)} className="space-y-4">
              <div>
                <label className="block mb-1">Note</label>
                <textarea
                  className="w-full px-3 py-2 border"
                  rows={4}
                  {...register("note", { required: true })}
                />
              </div>

              <Select
                label="Category"
                name="category"
                options={categoryOptions}
                register={register}
              />

              <Select
                label="Priority"
                name="priority"
                options={priorityOptions}
                register={register}
              />

              <Button type="submit">Add Note</Button>
            </form>
          </div>

          <div>
            <h2 className="text-xl mb-4">Recent Notes</h2>
            <div className="border max-h-96 overflow-y-auto">
              {notes.length > 0 ? (
                <div>
                  {notes.map((note) => (
                    <div key={note._id} className="p-4 border-b">
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`px-2 py-1 border text-xs ${
                            note.priority === "high"
                              ? "border-red-500"
                              : note.priority === "medium"
                              ? "border-yellow-500"
                              : "border-gray-500"
                          }`}
                        >
                          {note.category.toUpperCase()}
                        </span>
                        <span className="text-sm">
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mb-2">{note.note}</p>
                      <div className="text-sm">
                        by {note.caretaker?.firstName}{" "}
                        {note.caretaker?.lastName}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">No notes yet</div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "adherence" && (
        <div>
          <h2 className="text-xl mb-4">Adherence Report (Last 30 Days)</h2>
          <div className="border">
            {adherence.length > 0 ? (
              <div className="p-4">
                {adherence.map((day) => {
                  const takenCount =
                    day.statuses.find((s) => s.status === "taken")?.count || 0;
                  const missedCount =
                    day.statuses.find((s) => s.status === "missed")?.count || 0;
                  const adherenceRate =
                    day.totalDoses > 0
                      ? Math.round((takenCount / day.totalDoses) * 100)
                      : 0;

                  return (
                    <div
                      key={day._id}
                      className="flex justify-between items-center py-2 border-b"
                    >
                      <div>
                        <strong>{day._id}</strong>
                      </div>
                      <div className="flex space-x-4">
                        <span>Taken: {takenCount}</span>
                        <span>Missed: {missedCount}</span>
                        <span>Total: {day.totalDoses}</span>
                        <span
                          className={`px-2 py-1 border text-xs ${
                            adherenceRate >= 90
                              ? "border-green-500"
                              : adherenceRate >= 70
                              ? "border-yellow-500"
                              : "border-red-500"
                          }`}
                        >
                          {adherenceRate}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center">No adherence data available</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDetail;
