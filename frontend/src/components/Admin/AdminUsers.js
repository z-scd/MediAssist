import React, { useState, useEffect } from "react";
import { adminAPI } from "../../services/api";
import Button from "../Common/Button";
import Table from "../Common/Table";
import Input from "../Common/Input";
import Select from "../Common/Select";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchUsers();
  }, [currentPage, search, roleFilter]);

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers({
        page: currentPage,
        search,
        role: roleFilter,
      });
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, { role: newRole });
      fetchUsers();
    } catch (error) {
      console.error("Error updating role:", error);
    }
  };

  const handleDeactivate = async (userId) => {
    if (window.confirm("Are you sure you want to deactivate this user?")) {
      try {
        await adminAPI.deactivateUser(userId);
        fetchUsers();
      } catch (error) {
        console.error("Error deactivating user:", error);
      }
    }
  };

  const roleOptions = [
    { value: "", label: "All Roles" },
    { value: "user", label: "User" },
    { value: "caretaker", label: "Caretaker" },
    { value: "admin", label: "Admin" },
  ];

  const headers = [
    "Name",
    "Email",
    "Phone",
    "Role",
    "Verified",
    "Joined",
    "Actions",
  ];

  const renderRow = (user) => (
    <tr key={user._id}>
      <td className="px-4 py-2 border-b">
        {user.firstName} {user.lastName}
      </td>
      <td className="px-4 py-2 border-b">{user.email}</td>
      <td className="px-4 py-2 border-b">{user.phone}</td>
      <td className="px-4 py-2 border-b">
        <select
          value={user.role}
          onChange={(e) => handleRoleChange(user._id, e.target.value)}
          className="border px-2 py-1"
        >
          <option value="user">User</option>
          <option value="caretaker">Caretaker</option>
          <option value="admin">Admin</option>
        </select>
      </td>
      <td className="px-4 py-2 border-b">
        <div className="text-sm">
          <div>Email: {user.isEmailVerified ? "✓" : "✗"}</div>
          <div>Phone: {user.isPhoneVerified ? "✓" : "✗"}</div>
        </div>
      </td>
      <td className="px-4 py-2 border-b">
        {new Date(user.createdAt).toLocaleDateString()}
      </td>
      <td className="px-4 py-2 border-b">
        <Button
          onClick={() => handleDeactivate(user._id)}
          className="text-red-600"
        >
          Deactivate
        </Button>
      </td>
    </tr>
  );

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">User Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          options={roleOptions}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          placeholder="Filter by role"
        />
      </div>

      <Table headers={headers} data={users} renderRow={renderRow} />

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
    </div>
  );
};

export default AdminUsers;
