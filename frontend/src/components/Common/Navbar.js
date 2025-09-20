// src/components/Layout/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const userNavItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/medicines', label: 'Medicines' },
    { path: '/profile', label: 'Profile' },
    { path: '/caretakers', label: 'Caretakers' },
  ];

  const caretakerNavItems = [
    { path: '/caretaker-dashboard', label: 'Caretaker Dashboard' },
  ];

  const adminNavItems = [
    { path: '/admin', label: 'Admin Dashboard' },
    { path: '/admin/users', label: 'Users' },
    { path: '/admin/medicines', label: 'Medicines' },
  ];

  return (
    <nav className="bg-white border-b border-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/dashboard" className="text-xl font-bold">
                Medicine App
              </Link>
            </div>
            
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {userNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`border-transparent inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                    isActive(item.path) ? 'border-gray-900 text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              
              {(user?.role === 'caretaker' || user?.role === 'admin') && 
                caretakerNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`border-transparent inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      isActive(item.path) ? 'border-gray-900 text-gray-900' : 'text-gray-500'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))
              }
              
              {user?.role === 'admin' && 
                adminNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`border-transparent inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                      isActive(item.path) ? 'border-gray-900 text-gray-900' : 'text-gray-500'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))
              }
            </div>
          </div>

          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            <div className="text-gray-700 mr-4">
              {user?.firstName} {user?.lastName}
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-500 border border-gray-300 px-3 py-1 text-sm"
            >
              Logout
            </button>
          </div>

          <div className="sm:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700"
            >
              Menu
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="sm:hidden">
          <div className="pt-2 pb-3 space-y-1 border-t border-gray-300">
            {userNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                  isActive(item.path) ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            
            {(user?.role === 'caretaker' || user?.role === 'admin') && 
              caretakerNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    isActive(item.path) ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))
            }
            
            {user?.role === 'admin' && 
              adminNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${
                    isActive(item.path) ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))
            }
            
            <div className="border-t border-gray-200 pt-4 pb-3">
              <div className="flex items-center px-4">
                <div className="text-base font-medium text-gray-800">
                  {user?.firstName} {user?.lastName}
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <button
                  onClick={handleLogout}
                  className="block px-4 py-2 text-base font-medium text-gray-500"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;