import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfilePage.css";
import Navbar1 from "../components/Navbar1";
import History from "./History";
import ReviewsList from "../components/ReviewsList";
import ReviewModule from "../components/Review";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    fullname: "",
    email: "",
    dob: "",
    gender: "",
    address: "",
    profileImage: "/assets/default-avatar.png",
  });
  const [editMode, setEditMode] = useState(false);
  const [currentTab, setCurrentTab] = useState("profile");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    setIsAdmin(adminAuth === "true");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    localStorage.setItem("user", JSON.stringify(user));
    setEditMode(false);
    alert("Profile updated successfully!");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () =>
        setUser((prev) => ({ ...prev, profileImage: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="profile-page-container">
      <Navbar1
        navItemsOverride={[
          ...(!isAdmin ? [{ label: "About Us", path: "/about" }] : []), // Remove "About Us" for admin
          { label: "Profile", path: "/ProfilePage" },
          { label: "Home", path: "/home" },
          ...(!isAdmin ? [{ label: "Contact", path: "/home#contact" }] : []), // Remove "Contact" for admin
          ...(isAdmin ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }] : []),
        ]}
      />

      <div className="profile-content">
        {/* Sidebar */}
        <div className="profile-sidebar">
          <div className="sidebar-user">
            <img
              src={user.profileImage}
              alt="Avatar"
              className="profile-avatar"
            />
            {editMode && (
              <label className="upload-btn">
                Change
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  hidden
                />
              </label>
            )}
            <h3>{user.fullname || "Your Name"}</h3>
            <p className="user-email">
              {user.email || "your.email@example.com"}
            </p>
          </div>

          <div className="sidebar-menu">
            <button
              className={`menu-item ${
                currentTab === "profile" ? "active" : ""
              }`}
              onClick={() => setCurrentTab("profile")}
            >
              <span className="menu-icon">👤</span>
              Profile
            </button>
            {/* <button
              className={`menu-item ${
                currentTab === "history" ? "active" : ""
              }`}
              onClick={() => setCurrentTab("history")}
            >
              <span className="menu-icon">📊</span>
              History
            </button> */}
            <button
              className={`menu-item ${
                currentTab === "reviews" ? "active" : ""
              }`}
              onClick={() => setCurrentTab("reviews")}
            >
              <span className="menu-icon">⭐</span>
              Reviews
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="profile-main">
          {currentTab === "profile" ? (
            <>
              <div className="section-header">
                <h2>Personal Information</h2>
                <p>Your account details</p>
                {!editMode && (
                  <button
                    className="edit-btn"
                    onClick={() => setEditMode(true)}
                  >
                    <span className="edit-icon">✏️</span> Edit
                  </button>
                )}
              </div>

              <div className="profile-sections">
                <section className="info-section">
                  <h3>Personal Details</h3>
                  <div className="details-grid">
                    <div className="field">
                      <label>Full Name</label>
                      {editMode ? (
                        <input
                          name="fullname"
                          value={user.fullname}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                        />
                      ) : (
                        <span>{user.fullname}</span>
                      )}
                    </div>

                    <div className="field">
                      <label>Date of Birth</label>
                      {editMode ? (
                        <input
                          type="date"
                          name="dob"
                          value={user.dob || ""}
                          onChange={handleChange}
                          placeholder="Select your date of birth"
                        />
                      ) : (
                        <span>
                          {user.dob
                            ? new Date(user.dob).toLocaleDateString() +
                              ` (Age: ${new Date().getFullYear() -
                                new Date(user.dob).getFullYear()})`
                            : "-"}
                        </span>
                      )}
                    </div>

                    <div className="field">
                      <label>Gender</label>
                      {editMode ? (
                        <select
                          name="gender"
                          value={user.gender}
                          onChange={handleChange}
                        >
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      ) : (
                        <span>{user.gender || "-"}</span>
                      )}
                    </div>
                  </div>
                </section>

                <section className="info-section">
                  <h3>Contact Information</h3>
                  <div className="details-grid">
                    <div className="field">
                      <label>Email Address</label>
                      <span>{user.email}</span>
                    </div>
                    <div className="field">
                      <label>Phone Number</label>
                      {editMode ? (
                        <input
                          name="phone"
                          value={user.phone || ""}
                          onChange={handleChange}
                          placeholder="Enter your phone number"
                        />
                      ) : (
                        <span>{user.phone || "-"}</span>
                      )}
                    </div>
                  </div>
                </section>

                <section className="info-section">
                  <h3>Shipping Address</h3>
                  <div className="address-field">
                    {editMode ? (
                      <textarea
                        name="address"
                        value={user.address}
                        onChange={handleChange}
                        placeholder="Enter your shipping address"
                      />
                    ) : (
                      <span>{user.address || "-"}</span>
                    )}
                  </div>
                </section>
              </div>

              <div className="profile-actions">
                {editMode ? (
                  <>
                    <button className="save-btn" onClick={handleSave}>
                      Save
                    </button>
                    <button
                      className="cancel-btn"
                      onClick={() => setEditMode(false)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    className="edit-btn"
                    onClick={() => setEditMode(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </div>
            </>
          ) : currentTab === "history" ? (
            <History hideNavbar={true} />
          ) : currentTab === "reviews" ? (
            <div className="reviews-tab-content">
              <ReviewsList
                onNavigateToUpload={() => navigate("/upload-product")}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
