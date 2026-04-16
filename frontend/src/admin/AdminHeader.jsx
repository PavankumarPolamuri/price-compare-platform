// src/admin/AdminHeader.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaCog,
  FaUser,
  FaSave,
  FaTimes,
  FaHome,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminHeader.css";

const AdminHeader = () => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [adminData, setAdminData] = useState({
    name: "Admin",
    email: "",
    profileImage: "/default-admin.png",
    role: "Administrator",
    joinedOn: "",
  });

  const [editData, setEditData] = useState({
    name: "",
    email: "",
    profileImage: null,
  });
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  // ✅ Fetch admin profile on mount
  useEffect(() => {
    const fetchAdminProfile = async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        navigate("/admin/login");
        return;
      }

      try {
        const res = await axios.get("http://localhost:8000/api/admin/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data?.admin) {
          const { name, email, profileImage, role, createdAt } = res.data.admin;
          setAdminData({
            name: name || "Admin",
            email: email || "",
            profileImage: profileImage?.startsWith("uploads/")
              ? `http://localhost:8000/${profileImage}`
              : profileImage || "/default-admin.png",
            role: role || "Administrator",
            joinedOn: createdAt
              ? new Date(createdAt).toLocaleDateString()
              : "—",
          });
        }
      } catch (err) {
        console.error("Failed to fetch admin profile:", err);
        if (err.response?.status === 401) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("isAdminAuthenticated");
          navigate("/admin/login");
        }
      }
    };

    fetchAdminProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target)
      ) {
        setShowUserMenu(false);
        setShowProfile(false);
        setShowSettings(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("isAdminAuthenticated");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("jwt_token");
    // Reset currentUser to guest when admin logs out
    localStorage.setItem("currentUser", "guest");
    // Dispatch custom event to notify other components of user change
    window.dispatchEvent(new CustomEvent("userChanged"));
    navigate("/");
  };

  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ✅ Save Settings
  const handleSaveSettings = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    const formData = new FormData();
    if (editData.name) formData.append("name", editData.name);
    if (editData.email) formData.append("email", editData.email);
    if (editData.profileImage)
      formData.append("profileImage", editData.profileImage);

    try {
      const res = await axios.put(
        "http://localhost:8000/api/admin/update-profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data?.updatedAdmin) {
        setAdminData((prev) => ({
          ...prev,
          ...res.data.updatedAdmin,
          profileImage: res.data.updatedAdmin.profileImage
            ? `http://localhost:8000/${res.data.updatedAdmin.profileImage}`
            : prev.profileImage,
        }));
        alert("Profile updated successfully!");
        setShowSettings(false);
      }
    } catch (err) {
      console.error("Error updating admin profile:", err);
      alert("Failed to update profile.");
    }
  };

  return (
    <header className="admin-header">
      <h1 className="header-title">Compario Admin Dashboard</h1>

      <div className="admin-actions">
        {/* 🏠 Home Button */}
        <button
          className="home-nav-button"
          onClick={() => {
            navigate("/home");
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          title="Go to Home"
        >
          <FaHome />
          <span>Home</span>
        </button>

        {/* 👤 User Menu */}
        <div className="user-wrapper" ref={userMenuRef}>
          <div
            className="user-toggle"
            onClick={() => {
              setShowUserMenu(!showUserMenu);
            }}
          >
            <img
              key={adminData.profileImage}
              src={adminData.profileImage}
              alt="Admin"
              className="admin-profile-image"
              onError={(e) => {
                if (e.target.src !== "/default-admin.png" && !e.target.src.includes("default-admin")) {
                  e.target.src = "/default-admin.png";
                }
              }}
              onLoad={(e) => {
                e.target.style.opacity = "1";
              }}
              style={{ opacity: 0, transition: "opacity 0.2s ease-in" }}
            />
            <span className="user-name">{adminData.name}</span>
          </div>

          {showUserMenu && (
            <div className="dropdown-menu wide-menu">
              <div className="dropdown-header">
                <img
                  src={adminData.profileImage}
                  alt="Admin Profile"
                  className="admin-profile-image-small"
                  onError={(e) => {
                    if (e.target.src !== "/default-admin.png" && !e.target.src.includes("default-admin")) {
                      e.target.src = "/default-admin.png";
                    }
                  }}
                />
                <div>
                  <div className="admin-name">{adminData.name}</div>
                  <div className="admin-email">{adminData.email}</div>
                </div>
              </div>
              <ul>
                <li
                  onClick={() => {
                    setShowProfile(!showProfile);
                    setShowSettings(false);
                  }}
                >
                  <FaUser /> Profile
                </li>
                <li
                  onClick={() => {
                    setShowSettings(!showSettings);
                    setShowProfile(false);
                  }}
                >
                  <FaCog /> Settings
                </li>
                <li className="red border-top" onClick={handleLogout}>
                  <FaSignOutAlt /> Logout
                </li>
              </ul>

              {/* ✅ Inline Profile Info */}
              {showProfile && (
                <div className="profile-section">
                  <img
                    src={adminData.profileImage}
                    alt="Profile"
                    className="profile-img-lg"
                  />
                  <h4>{adminData.name}</h4>
                  <p>{adminData.email}</p>
                  <p>
                    <strong>Role:</strong> {adminData.role}
                  </p>
                </div>
              )}

              {/* ✅ Inline Settings Form */}
              {showSettings && (
                <div className="settings-section">
                  <h4>Edit Profile</h4>
                  <input
                    type="text"
                    name="name"
                    placeholder="New Name"
                    onChange={handleEditChange}
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="New Email"
                    onChange={handleEditChange}
                  />
                  <input
                    type="file"
                    name="profileImage"
                    accept="image/*"
                    onChange={handleEditChange}
                  />
                  <div className="settings-buttons">
                    <button onClick={handleSaveSettings}>
                      <FaSave /> Save
                    </button>
                    <button
                      onClick={() => setShowSettings(false)}
                      className="cancel-btn"
                    >
                      <FaTimes /> Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
