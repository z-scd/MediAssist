import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import VerifyEmail from "./components/Auth/VerifyEmail";
import VerifyPhone from "./components/Auth/VerifyPhone";
import Dashboard from "./components/Dashboard/Dashboard";
import Medicines from "./components/Medicines/Medicines";
import AddMedicine from "./components/Medicines/AddMedicine";
import EditMedicine from "./components/Medicines/EditMedicine";
import MedicineDetail from "./components/Medicines/MedicineDetail";
import Profile from "./components/Profile/Profile";
import HealthProfile from "./components/Profile/HealthProfile";
import CaretakerProfile from "./components/CaretakerProfile";
import Caretakers from "./components/Caretakers/Caretakers";
import CaretakerDashboard from "./components/Caretakers/CaretakerDashboard";
import PatientDetail from "./components/Caretakers/PatientDetail";
import AdminDashboard from "./components/Admin/AdminDashboard";
import AdminUsers from "./components/Admin/AdminUsers";
import AdminMedicines from "./components/Admin/AdminMedicines";
import Navbar from "./components/Layout/Navbar";
import Home from "./components/Common/Home";

function ProtectedRoute({ children, roles = [] }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/dashboard" />;

  return children;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div>
          <Routes>
            <Route
              path="/"
              element={
                <PublicRoute>
                  <Home />
                </PublicRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/verify-phone" element={<VerifyPhone />} />

            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <div>
                    <Navbar />
                    <main>
                      <Routes>
                        <Route
                          path="/"
                          element={<Navigate to="/dashboard" />}
                        />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/medicines" element={<Medicines />} />
                        <Route
                          path="/medicines/add"
                          element={<AddMedicine />}
                        />
                        <Route
                          path="/medicines/:id"
                          element={<MedicineDetail />}
                        />
                        <Route
                          path="/medicines/:id/edit"
                          element={<EditMedicine />}
                        />
                        <Route path="/profile" element={<Profile />} />
                        <Route
                          path="/health-profile"
                          element={<HealthProfile />}
                        />
                        <Route path="/caretakers" element={<Caretakers />} />
                        <Route
                          path="/caretakers/:id"
                          element={<CaretakerProfile />}
                        />

                        <Route
                          path="/caretaker-dashboard"
                          element={
                            <ProtectedRoute roles={["caretaker", "admin"]}>
                              <CaretakerDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/patients/:id"
                          element={
                            <ProtectedRoute roles={["caretaker", "admin"]}>
                              <PatientDetail />
                            </ProtectedRoute>
                          }
                        />

                        <Route
                          path="/admin"
                          element={
                            <ProtectedRoute roles={["admin"]}>
                              <AdminDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/users"
                          element={
                            <ProtectedRoute roles={["admin"]}>
                              <AdminUsers />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/medicines"
                          element={
                            <ProtectedRoute roles={["admin"]}>
                              <AdminMedicines />
                            </ProtectedRoute>
                          }
                        />
                      </Routes>
                    </main>
                  </div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
