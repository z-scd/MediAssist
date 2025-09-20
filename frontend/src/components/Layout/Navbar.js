import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const userNavItems = [
    // { path: "/dashboard", label: "Dashboard" },
    // { path: "/medicines", label: "Medicines" },
    { path: "/profile", label: "Profile" },
    // { path: "/caretakers", label: "Caretakers" },
  ];

  const caretakerNavItems = [
    { path: "/caretaker-dashboard", label: "Caretaker Dashboard" },
  ];

  const adminNavItems = [
    { path: "/admin", label: "Admin Dashboard" },
    { path: "/admin/users", label: "Users" },
    { path: "/admin/medicines", label: "Medicines" },
  ];

  return (
    <nav className="border-b p-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="text-xl font-bold">
            Medicine App
          </Link>

          <div className="hidden md:flex space-x-4">
            {userNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-1 ${
                  isActive(item.path) ? "border-b-2" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}

            {(user?.role === "caretaker" || user?.role === "admin") &&
              caretakerNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1 ${
                    isActive(item.path) ? "border-b-2" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}

            {user?.role === "admin" &&
              adminNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1 ${
                    isActive(item.path) ? "border-b-2" : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-4">
          <span>
            {user?.firstName} {user?.lastName}
          </span>
          <button onClick={handleLogout} className="border px-3 py-1">
            Logout
          </button>
        </div>

        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)}>Menu</button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden mt-4 border-t pt-4">
          <div className="space-y-2">
            {userNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3 py-2 ${
                  isActive(item.path) ? "border-l-2" : ""
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}

            {(user?.role === "caretaker" || user?.role === "admin") &&
              caretakerNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 ${
                    isActive(item.path) ? "border-l-2" : ""
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

            {user?.role === "admin" &&
              adminNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block px-3 py-2 ${
                    isActive(item.path) ? "border-l-2" : ""
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}

            <div className="border-t pt-2 mt-2">
              <div className="px-3 py-2">
                {user?.firstName} {user?.lastName}
              </div>
              <button
                onClick={handleLogout}
                className="block px-3 py-2 w-full text-left"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
