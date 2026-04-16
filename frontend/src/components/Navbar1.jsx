/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaBars,
  FaChevronDown,
  FaCog,
  FaPowerOff,
  FaBirthdayCake,
  FaVenusMars,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaLock,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Navbar1.css";
import defaultAvatar from "/assets/default-avatar.png";
import ProfilePage from "../pages/ProfilePage";

export default function Navbar({ navItemsOverride }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // -------------------- STATE --------------------
  const [visible, setVisible] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isChangePwdOpen, setIsChangePwdOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [profilePic, setProfilePic] = useState(defaultAvatar);
  const [userData, setUserData] = useState({});
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const profileRef = useRef(null);
  const toggleRef = useRef(null);

  // -------------------- EFFECTS --------------------
  useEffect(() => {
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    const storedUser = localStorage.getItem("user");

    if (adminAuth === "true") {
      setIsAdmin(true);
      setIsLoggedIn(true);
      // Fetch admin profile data
      const fetchAdminProfile = async () => {
        try {
          const token = localStorage.getItem("adminToken");
          if (token) {
            const res = await axios.get("http://localhost:8000/api/admin/profile", {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (res.data?.admin) {
              const admin = res.data.admin;
              setUserData({
                fullname: admin.name || "Admin",
                email: admin.email || "",
                profileImage: admin.profileImage || defaultAvatar,
              });
              if (admin.profileImage) {
                setProfilePic(
                  admin.profileImage.startsWith("http")
                    ? admin.profileImage
                    : `http://localhost:8000/${admin.profileImage}`
                );
              }
            }
          }
        } catch (err) {
          console.error("Failed to fetch admin profile:", err);
          // Set default admin data
          setUserData({
            fullname: "Admin",
            email: "",
            profileImage: defaultAvatar,
          });
        }
      };
      fetchAdminProfile();
    } else if (storedUser) {
      setIsLoggedIn(true);
      // Load user data for standard users
      const user = JSON.parse(storedUser);
      setUserData(user);
      if (user.profileImage) setProfilePic(user.profileImage);
    }

    setTimeout(() => setVisible(true), 50);
  }, []);

  // -------------------- HANDLERS --------------------
  const handleNavClick = (path) => {
    // Handle hash navigation properly
    if (path.includes('#')) {
      const [routePath, hash] = path.split('#');
      navigate(routePath);
      // Wait for navigation to complete, then scroll to hash
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          const offset = 80; // Account for navbar height
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - offset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 100);
    } else {
      // If navigating to /home or /about, scroll to top
      if (path === '/home' || path === '/about') {
        // If already on the same page, just scroll to top
        if (location.pathname === path) {
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });
        } else {
          navigate(path);
          // Wait for navigation to complete, then scroll to top
          setTimeout(() => {
            window.scrollTo({
              top: 0,
              behavior: 'smooth'
            });
          }, 100);
        }
      } else {
        navigate(path);
      }
    }
    setIsNavOpen(false);
  };

  // Reusable logout for both Admin and User
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("isAdminAuthenticated");
    localStorage.removeItem("jwt_token");
    // Reset currentUser to guest when logging out
    localStorage.setItem("currentUser", "guest");
    // Dispatch custom event to notify other components of user change
    window.dispatchEvent(new CustomEvent("userChanged"));
    navigate("/");
    // Scroll to top after navigation
    setTimeout(() => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }, 100);
  };

  // -------------------- NAV ITEMS --------------------
  // Use navItemsOverride if provided, otherwise use default navItems
  const defaultNavItems = [
    { label: "Home", path: "/home" },
    { label: "Upload Product", path: "/upload-product" },
    { label: "Comparison History", path: "/comparison" },
    // Only show Admin Dashboard link if logged in as admin
    ...(isAdmin
      ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }]
      : []),
  ];
  const navItems = navItemsOverride || defaultNavItems;

  // Profile menu items - different for admin vs user
  const profileMenuItems = isAdmin
    ? [
        {
          label: "Admin Dashboard",
          icon: <FaCog />,
          action: () => navigate("/admin/dashboard"),
        },
        {
          label: "Sign Out",
          icon: <FaPowerOff />,
          isDanger: true,
          action: handleLogout,
        },
      ]
    : [
        {
          label: "Edit Profile",
          icon: <FaCog />,
          action: () => navigate("/profile"),
        },
        {
          label: "Change Password",
          icon: <FaLock />,
          action: () => setIsChangePwdOpen((prev) => !prev),
        },
        {
          label: "Sign Out",
          icon: <FaPowerOff />,
          isDanger: true,
          action: handleLogout,
        },
      ];

  // ... (Keep existing resize/clickOutside effects and other handlers like handleChangePassword) ...
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target) &&
        toggleRef.current &&
        !toggleRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
        setIsChangePwdOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChangePassword = async () => {
    // ... (Keep your existing password change logic here) ...
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    if (getPasswordStrength(newPassword) === "Weak") {
      toast.warn("Password is too weak!");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("User not authenticated. Please log in again.");
      navigate("/");
      return;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/auth/change-password",
        {
          email: userData.email,
          new_password: newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Password changed successfully!", {
        position: "top-right",
        autoClose: 2500,
        theme: "colored",
      });
      setNewPassword("");
      setConfirmPassword("");
      setIsChangePwdOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to change password", {
        position: "top-right",
        autoClose: 3000,
        theme: "colored",
      });
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const diff = Date.now() - birthDate.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return "";
    if (pwd.length < 6) return "Weak";
    if (pwd.match(/[A-Z]/) && pwd.match(/[0-9]/) && pwd.match(/[!@#$%^&*]/))
      return "Strong";
    return "Medium";
  };

  const navStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 50px",
    background: "#fff",
    color: "#000",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    borderBottomLeftRadius: "12px",
    borderBottomRightRadius: "12px",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    fontFamily: "'Outfit', sans-serif",
    transition: "transform 0.5s ease, opacity 0.5s ease",
    transform: visible ? "translateY(0)" : "translateY(-100px)",
    opacity: visible ? 1 : 0,
  };

  return (
    <>
      <nav style={navStyle}>
        <div className="navbar-logo">
          <img
            src="/logo.png"
            alt="Logo"
            onError={(e) => (e.target.style.display = "none")}
          />
          <div className="navbar-logo-text">
            <span>COM</span>
            <span>PARIO</span>
          </div>
        </div>

        {/* Desktop Menu */}
        {windowWidth >= 960 && (
          <ul className="nav-menu">
            {navItems.map((item) => (
              <li key={item.label} onClick={() => handleNavClick(item.path)}>
                {item.label}
              </li>
            ))}

            {/* PROFILE SECTION - Same UI for both Admin and User */}
            {isLoggedIn && (
              <li>
                <div
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  className="profile-toggle"
                  ref={toggleRef}
                >
                  <img
                    src={profilePic}
                    alt="avatar"
                    className="avatar"
                  />
                  <span>
                    <FaChevronDown />
                  </span>
                </div>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      ref={profileRef}
                      className="profile-dropdown card-profile"
                      initial={{ opacity: 0, y: -50 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -50 }}
                      transition={{ duration: 0.4 }}
                    >
                      <div className="profile-header">
                        <img
                          src={profilePic}
                          alt="avatar"
                          className="profile-pic-lg"
                        />
                        <div className="profile-info-lg">
                          <strong>{userData.fullname || (isAdmin ? "Admin" : "User")}</strong>
                          <div className="profile-email-lg">
                            {userData.email || ""}
                          </div>
                        </div>
                      </div>
                      {!isAdmin && (
                        <div className="profile-details-lg">
                          {userData.dob && (
                            <div>
                              <FaBirthdayCake /> <strong>Age:</strong>{" "}
                              <span>{calculateAge(userData.dob)}</span>
                            </div>
                          )}
                          {userData.gender && (
                            <div>
                              <FaVenusMars /> <strong>Gender:</strong>{" "}
                              <span>{userData.gender}</span>
                            </div>
                          )}
                          {userData.address && (
                            <div>
                              <FaMapMarkerAlt /> <strong>Address:</strong>{" "}
                              <span>{userData.address}</span>
                            </div>
                          )}
                          {userData.phone && (
                            <div>
                              <FaPhoneAlt /> <strong>Phone:</strong>{" "}
                              <span>{userData.phone}</span>
                            </div>
                          )}
                        </div>
                      )}
                      {!isAdmin && <hr />}
                      {!isAdmin && isChangePwdOpen && (
                        <div className="change-password-container">
                          <div style={{ position: "relative" }}>
                            <input
                              type={showPassword ? "text" : "password"}
                              placeholder="New Password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <span
                              className="eye-icon"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                          </div>
                          <div style={{ position: "relative" }}>
                            <input
                              type={showPassword ? "text" : "password"}
                              placeholder="Confirm Password"
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                            />
                            <span
                              className="eye-icon"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                          </div>
                          {newPassword && (
                            <div
                              className={`password-strength ${getPasswordStrength(
                                newPassword
                              ).toLowerCase()}`}
                            >
                              Strength: {getPasswordStrength(newPassword)}
                            </div>
                          )}
                          <button
                            className="update-password-btn"
                            onClick={handleChangePassword}
                          >
                            Update Password
                          </button>
                        </div>
                      )}
                      {profileMenuItems.map((item) => (
                        <div
                          key={item.label}
                          className={`profile-action ${
                            item.isDanger ? "danger" : ""
                          }`}
                          onClick={() => {
                            if (item.action) item.action();
                          }}
                        >
                          {item.icon} <span>{item.label}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )}
          </ul>
        )}

        {/* Mobile Menu */}
        {windowWidth < 960 && (
          <>
            <div
              onClick={() => setIsNavOpen(!isNavOpen)}
              className="mobile-toggle"
            >
              <FaBars />
            </div>
            <AnimatePresence>
              {isNavOpen && (
                <motion.div
                  className="mobile-menu"
                  initial={{ opacity: 0, y: -50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -50 }}
                  transition={{ duration: 0.4 }}
                >
                  {navItems.map((item) => (
                    <div
                      key={item.label}
                      onClick={() => handleNavClick(item.path)}
                    >
                      {item.label}
                    </div>
                  ))}
                  {/* Mobile Profile Options - Same for both Admin and User */}
                  {isLoggedIn &&
                    profileMenuItems.map((item) => (
                      <div
                        key={item.label}
                        style={{ color: item.isDanger ? "red" : "#333" }}
                        onClick={() => {
                          if (item.action) item.action();
                          setIsNavOpen(false);
                        }}
                      >
                        {item.label}
                      </div>
                    ))}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </nav>
      <ToastContainer />
    </>
  );
}
