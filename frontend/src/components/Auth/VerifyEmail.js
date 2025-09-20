import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { authAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await authAPI.verifyEmail(token);
        setStatus("success");
        setMessage(response.data.message);
        // Optionally update user state in AuthContext if needed
        if (user) {
          setUser({ ...user, isEmailVerified: true });
        }
        setTimeout(() => {
          navigate("/login");
        }, 3000); // Redirect to login after 3 seconds
      } catch (error) {
        setStatus("error");
        setMessage(error.response?.data?.message || "Verification failed");
      }
    };

    if (user?.isEmailVerified) {
      navigate("/dashboard"); // Redirect to dashboard if already verified and logged in
    } else {
      verifyEmail();
    }
  }, [token, navigate, user, setUser]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full p-8 text-center">
        {status === "verifying" && (
          <div>
            <h2 className="text-3xl mb-4">Verifying...</h2>
            <div>Loading...</div>
          </div>
        )}

        {status === "success" && (
          <div>
            <h2 className="text-3xl mb-4">Email Verified!</h2>
            <p className="mb-4">{message}</p>
            <p>Redirecting to login...</p>
          </div>
        )}

        {status === "error" && (
          <div>
            <h2 className="text-3xl mb-4">Verification Failed</h2>
            <p className="mb-4">{message}</p>
            <Link to="/register">Back to Register</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
