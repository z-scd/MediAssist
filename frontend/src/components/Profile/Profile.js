import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { authAPI } from "../../services/api";
import Button from "../Common/Button";

const Profile = () => {
  const { user } = useAuth();
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    console.log("Current user object in Profile.js:", user);
    console.log("Profile photo URL in Profile.js:", user?.profilePhoto);
  }, [user]);

  const handlePhotoUpload = async () => {
    if (!profilePhoto) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("profilePhoto", profilePhoto);

    try {
      await authAPI.uploadProfilePhoto(formData);
      window.location.reload(); // Simple refresh to update photo
    } catch (error) {
      console.error("Error uploading photo:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-8">Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="border p-6">
          <h2 className="text-xl mb-4">Personal Information</h2>

          <div className="space-y-3">
            <div>
              <strong>Name:</strong> {user?.firstName} {user?.lastName}
            </div>
            <div>
              <strong>Email:</strong> {user?.email}
              {user?.isEmailVerified ? (
                <span className="ml-2 text-green-600">(Verified)</span>
              ) : (
                <>
                  <span className="ml-2 text-red-600">(Not Verified)</span>
                  <Button>Verify Email</Button>
                </>
              )}
            </div>
            <div>
              <strong>Phone:</strong> {user?.phone}
              {user?.isPhoneVerified ? (
                <span className="ml-2 text-green-600">(Verified)</span>
              ) : (
                <span className="ml-2 text-red-600">(Not Verified)</span>
              )}
            </div>
            <div>
              <strong>Role:</strong> {user?.role}
            </div>
            <div>
              <strong>Member Since:</strong>{" "}
              {new Date(user?.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="border p-6">
          <h2 className="text-xl mb-4">Profile Photo</h2>

          {user?.profilePhoto ? (
            <img
              src={`${process.env.REACT_APP_API_BASE_URL || "http://localhost:5000"}${user.profilePhoto}`}
              alt="Profile"
              className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
            />
          ) : (
            <div className="w-32 h-32 border mb-4 flex items-center justify-center">
              No Photo
            </div>
          )}

          <div className="space-y-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProfilePhoto(e.target.files[0])}
              className="border p-2 w-full"
            />
            <Button
              onClick={handlePhotoUpload}
              disabled={!profilePhoto || uploading}
              className="w-full"
            >
              {uploading ? "Uploading..." : "Upload Photo"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl mb-4">Quick Actions</h2>
        <div className="space-x-4">
          <Link to="/health-profile">
            <Button>Update Health Profile</Button>
          </Link>
          <Link to="/medicines">
            <Button>Manage Medicines</Button>
          </Link>
          <Link to="/caretakers">
            <Button>Manage Caretakers</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Profile;
