import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { FaUserAlt, FaEnvelope, FaLock, FaKey, FaCamera } from "react-icons/fa";
import { motion } from "framer-motion";
import "./AdminLogin.css";
import Navbar from "../components/Navbar";

// ================== AuthLayout Component ==================
const AuthLayout = ({ children, imageUrl }) => (
  <div className="auth-card">
    <div className="auth-form-section">{children}</div>
    <div className="auth-illustration-section">
      <img
        src={imageUrl}
        alt="Authentication Illustration"
        className="illustration-image"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "/assets/images/login.png";
        }}
      />
    </div>
  </div>
);

const AdminLogin = () => {
  const [state, setState] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [profilePic, setProfilePic] = useState(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [loginKey, setLoginKey] = useState("");
  // New loading state
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  // Toast options for a consistent, beautiful look
  const toastOptions = {
    position: "top-right",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: "colored",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !email ||
      !password ||
      (state === "register" && (!name || !accessKey))
    ) {
      toast.error("Please fill in all required fields!", toastOptions);
      return;
    }

    setIsLoading(true); // Start loading animation

    const endpoint =
      state === "login"
        ? "http://127.0.0.1:8000/api/admin/login"
        : "http://127.0.0.1:8000/api/admin/register";

    let payload;
    let config = {};

    if (state === "login") {
      // Login key is optional - admins created through management can login without it
      payload = { email, password };
      if (accessKey) {
        payload.login_key = accessKey;
      }
      config = { headers: { "Content-Type": "application/json" } };
    } else {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("registration_key", accessKey);
      if (profilePic) {
        formData.append("profile_pic", profilePic);
      }
      payload = formData;
    }

    try {
      const res = await axios.post(endpoint, payload, config);
      const data = res.data;

      if (state === "login") {
        if (!data.token) throw new Error("Token not received");
        // Clear user authentication flags when admin logs in
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("jwt_token");
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("isAdminAuthenticated", "true");

        toast.success("🎉 Welcome back, Admin!", toastOptions);
        // Slight delay to let user see the success message before redirecting
        setTimeout(() => navigate("/home"), 1500);
      } else {
        setLoginKey(data.login_key);
        setShowKeyModal(true);
        toast.success("🚀 Admin account created successfully!", toastOptions);
        setState("login");
        setName("");
        setEmail("");
        setPassword("");
        setAccessKey("");
        setProfilePic(null);
      }
    } catch (err) {
      console.error("Login/Register error:", err.response || err);
      toast.error(
        err.response?.data?.detail || "Something went wrong!",
        toastOptions
      );
    } finally {
      setIsLoading(false); // Stop loading animation
    }
  };

  const getAuthImage = () => {
    return state === "login"
      ? "/assets/images/login.png"
      : "/assets/images/signup.png";
  };

  return (
    <>
      <Navbar />
      <motion.div
        className="auth-bg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ type: "tween", ease: "anticipate", duration: 0.5 }}
      >
        <AuthLayout imageUrl={getAuthImage()}>
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <h2 className="auth-title">
              Admin {state === "login" ? "Login" : "Register"}
            </h2>
            <p className="auth-desc">
              {state === "login"
                ? "Access your admin account"
                : "Fill all details to register as admin"}
            </p>

            {state === "register" && (
              <>
                <div className="input-group">
                  <FaUserAlt className="icon" />
                  <input
                    type="text"
                    placeholder="Type your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                <div className="input-group">
                  <FaCamera className="icon" />
                  <input
                    type="file"
                    accept="image/*"
                    placeholder="Profile Picture (Optional)"
                    onChange={(e) => setProfilePic(e.target.files[0])}
                    disabled={isLoading}
                  />
                </div>
              </>
            )}

            <div className="input-group">
              <FaEnvelope className="icon" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <FaLock className="icon" />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <FaKey className="icon" />
              <input
                type="text"
                required={state === "register"}
                placeholder={
                  state === "login"
                    ? "Enter Admin Login Key"
                    : "Enter Admin Registration Key"
                }
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                disabled={isLoading}
              />
            </div>
            {state === "login" && (
              <p style={{ fontSize: "12px", color: "#64748b", marginTop: "-10px", marginBottom: "10px" }}>
                Note: Login key is optional for admins created through management
              </p>
            )}
            {state === "register" && (
              <p style={{ fontSize: "12px", color: "#64748b", marginTop: "-10px", marginBottom: "10px" }}>
                Registration key is required to create an admin account
              </p>
            )}

            <button
              className="auth-btn"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  <span style={{ marginLeft: "8px" }}>
                    {state === "register"
                      ? "Creating Account..."
                      : "Logging In..."}
                  </span>
                </>
              ) : state === "register" ? (
                "Create Admin Account"
              ) : (
                "Login"
              )}
            </button>

            <p className="switch-link">
              {state === "register" ? (
                <>
                  Already have an account?{" "}
                  <span onClick={() => !isLoading && setState("login")}>
                    Login here
                  </span>
                </>
              ) : (
                <>
                  Want to register?{" "}
                  <span onClick={() => !isLoading && setState("register")}>
                    Click here
                  </span>
                </>
              )}
            </p>
          </form>
        </AuthLayout>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />

        {showKeyModal && (
          <div className="key-modal-overlay">
            <div className="key-modal">
              <h3>🎉 Admin Registered!</h3>
              <p>Your unique login key is:</p>
              <div className="key-display">{loginKey}</div>
              <p className="key-note">
                Save this key securely. You will need it for every login.
              </p>
              <button
                className="close-modal-btn"
                onClick={() => setShowKeyModal(false)}
              >
                I have saved it
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default AdminLogin;
