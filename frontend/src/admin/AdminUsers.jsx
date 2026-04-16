/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import apiClient from "./apiClient";
import {
  FaTimes,
  FaBan,
  FaTrash,
  FaEdit,
  FaCheckCircle,
  FaUserCircle,
  FaMapMarkerAlt,
  FaBirthdayCake,
  FaEnvelope,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

// --- Animation Variants ---
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
};

const modalDropIn = {
  hidden: { y: "-50px", opacity: 0, scale: 0.95 },
  visible: {
    y: "0",
    opacity: 1,
    scale: 1,
    transition: { type: "spring", damping: 25, stiffness: 500 },
  },
  exit: { y: "20px", opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

const tooltipVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.15, ease: "easeOut" },
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.1 } },
};

const tableContainerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const tableRowVariants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

// --- Helper Functions ---
const getAge = (dobString) => {
  if (!dobString) return "N/A";
  const today = new Date();
  const birthDate = new Date(dobString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return isNaN(age) ? "N/A" : age;
};

// --- Reusable Components ---
const Spinner = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
    style={{
      width: "24px",
      height: "24px",
      border: "3px solid #e5e7eb",
      borderTop: "3px solid #4f46e5",
      borderRadius: "50%",
    }}
  />
);
const SmallSpinner = () => (
  <motion.div
    animate={{ rotate: 360 }}
    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
    style={{
      width: "20px",
      height: "20px",
      border: "2px solid rgba(255,255,255,0.5)",
      borderTop: "2px solid #fff",
      borderRadius: "50%",
    }}
  />
);

const ActionButton = ({ children, onClick, color, title, disabled }) => (
  <motion.button
    whileHover={{ scale: 1.05, backgroundColor: "#f9fafb" }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    disabled={disabled}
    title={title}
    style={{
      padding: "8px",
      borderRadius: "8px",
      border: "1px solid #e5e7eb",
      background: "#fff",
      color: color,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.5 : 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    }}
  >
    {children}
  </motion.button>
);

// --- NEW: Beautiful Toast Notification Component ---
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";
  const color = isSuccess ? "#10b981" : "#ef4444"; // Green or Red
  const icon = isSuccess ? <FaCheckCircle size={18} /> : <FaBan size={18} />;

  const toastStyle = {
    position: "fixed",
    bottom: "30px",
    left: "50%",
    marginLeft: "-175px", // Half of width (350/2)
    width: "350px",
    maxWidth: "90vw",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    padding: "16px 20px",
    borderRadius: "16px",
    boxShadow:
      "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0,0,0,0.05)",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    zIndex: 9999,
    overflow: "hidden",
  };

  const iconBoxStyle = {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    backgroundColor: `${color}20`,
    color: color,
  };

  const progressStyle = {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: "3px",
    opacity: 0.7,
    backgroundColor: color,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={toastStyle}
    >
      <div style={iconBoxStyle}>{icon}</div>
      <span
        style={{
          color: "#1e293b",
          fontSize: "14px",
          fontWeight: "600",
          flexGrow: 1,
        }}
      >
        {message}
      </span>
      <motion.div
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 4, ease: "linear" }}
        style={progressStyle}
      />
    </motion.div>
  );
};

// --- NEW: Confirmation Modal Component ---
const ConfirmationModal = ({
  isOpen,
  title,
  message,
  onCancel,
  onConfirm,
  confirmText,
  confirmColor,
  icon,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirm();
    } catch (e) {
      console.error("Confirmation action failed", e);
    } finally {
      setIsConfirming(false);
      onCancel(); // Close modal after action
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={fadeIn}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 60,
        backdropFilter: "blur(4px)",
      }}
      onClick={onCancel}
    >
      <motion.div
        variants={modalDropIn}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden",
          margin: "20px",
        }}
      >
        <div style={{ padding: "24px", display: "flex", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              backgroundColor: `${confirmColor || "#dc2626"}1a`,
              color: confirmColor || "#dc2626",
            }}
          >
            {icon || <FaBan size={20} />}
          </div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {title}
            </h3>
            <p
              style={{
                margin: "8px 0 0 0",
                fontSize: "14px",
                color: "#4b5563",
                lineHeight: 1.5,
              }}
            >
              {message}
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            padding: "20px 24px",
            backgroundColor: "#f9fafb",
            borderTop: "1px solid #f3f4f6",
          }}
        >
          <motion.button
            type="button"
            whileHover={{ backgroundColor: "#f1f5f9" }}
            whileTap={{ scale: 0.98 }}
            onClick={onCancel}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              background: "#fff",
              color: "#374151",
              fontWeight: "500",
              cursor: "pointer",
            }}
          >
            Cancel
          </motion.button>
          <motion.button
            type="button"
            disabled={isConfirming}
            whileHover={{ opacity: 0.85 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleConfirm}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              border: "none",
              background: confirmColor || "#dc2626",
              color: "#fff",
              fontWeight: "600",
              cursor: isConfirming ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              minWidth: "110px",
              justifyContent: "center",
            }}
          >
            {isConfirming && <SmallSpinner />}
            {isConfirming ? "Processing..." : confirmText || "Confirm"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- User Detail Hover Card (Unchanged) ---
const UserDetailCard = ({ user, position }) => {
  if (!user) return null;

  return (
    <motion.div
      variants={tooltipVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{
        position: "fixed",
        top: position.y + 15,
        left: position.x + 15,
        backgroundColor: "white",
        borderRadius: "12px",
        boxShadow:
          "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
        padding: "20px",
        width: "280px",
        zIndex: 60,
        border: "1px solid #e5e7eb",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            overflow: "hidden",
            border: "3px solid #4f46e5",
            marginBottom: "12px",
            backgroundColor: "#e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#94a3b8",
          }}
        >
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.fullName}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => {
                e.target.style.display = "none";
                e.target.nextSibling.style.display = "block";
              }}
            />
          ) : (
            <FaUserCircle size={48} />
          )}
        </div>
        <h4
          style={{
            margin: "0",
            color: "#1f2937",
            fontSize: "18px",
            fontWeight: "700",
            textAlign: "center",
          }}
        >
          {user.fullName}
        </h4>
        <span
          style={{
            marginTop: "6px",
            display: "inline-flex",
            alignItems: "center",
            padding: "2px 10px",
            borderRadius: "9999px",
            fontSize: "11px",
            fontWeight: "600",
            backgroundColor: user.isActive ? "#dcfce7" : "#fee2e2",
            color: user.isActive ? "#15803d" : "#b91c1c",
          }}
        >
          {user.isActive ? "Active Account" : "Suspended"}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          fontSize: "14px",
          color: "#4b5563",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FaEnvelope style={{ color: "#9ca3af" }} />
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={user.email}
          >
            {user.email}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FaBirthdayCake style={{ color: "#9ca3af" }} />
          <span>
            Age: <strong>{getAge(user.dob)}</strong>{" "}
            <span style={{ fontSize: "12px", color: "#9ca3af" }}>
              ({user.dob || "N/A"})
            </span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
          <FaMapMarkerAlt style={{ color: "#9ca3af", marginTop: "3px" }} />
          <span style={{ lineHeight: "1.4" }}>
            {user.address || "No address provided"}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

// --- Edit User Modal (Unchanged) ---
const EditUserModal = ({ user, onClose, onSaveSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName || "",
    email: user.email || "",
    address: user.address || "",
    dob: user.dob || "",
    isActive: user.isActive !== undefined ? user.isActive : true,
  });
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    const updateData = {};
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== user[key]) updateData[key] = formData[key];
    });

    if (Object.keys(updateData).length === 0) {
      onClose();
      return;
    }

    try {
      const response = await apiClient.put(
        `/api/admin/users/${user.id}`,
        updateData
      );
      onSaveSuccess(response.data.user || { ...user, ...updateData });
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update user");
    } finally {
      setIsSaving(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    transition: "border-color 0.2s",
    outline: "none",
  };
  const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#374151",
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={fadeIn}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 50,
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <motion.div
        variants={modalDropIn}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "440px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          overflow: "hidden",
          margin: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 24px",
            borderBottom: "1px solid #f3f4f6",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: "700",
              color: "#111827",
            }}
          >
            Edit User Details
          </h3>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#9ca3af",
              padding: "4px",
              display: "flex",
            }}
          >
            <FaTimes size={18} />
          </motion.button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {error && (
            <div
              style={{
                padding: "12px",
                backgroundColor: "#fee2e2",
                color: "#b91c1c",
                borderRadius: "8px",
                fontSize: "14px",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "grid", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input
                name="fullName"
                style={inputStyle}
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                required
                onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
              />
            </div>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input
                type="email"
                name="email"
                style={inputStyle}
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
                onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
              />
            </div>
            <div>
              <label style={labelStyle}>Physical Address</label>
              <input
                name="address"
                style={inputStyle}
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
                onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div>
                <label style={labelStyle}>Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  style={inputStyle}
                  value={formData.dob}
                  onChange={handleChange}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>
              <div>
                <label style={labelStyle}>Account Status</label>
                <select
                  name="isActive"
                  style={inputStyle}
                  value={formData.isActive.toString()}
                  onChange={handleChange}
                  onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                >
                  <option value="true">Active</option>
                  <option value="false">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid #f3f4f6",
            }}
          >
            <motion.button
              type="button"
              whileHover={{ backgroundColor: "#f9fafb" }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              style={{
                padding: "10px 16px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                background: "#fff",
                color: "#374151",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              disabled={isSaving}
              whileHover={{ backgroundColor: "#4338ca" }}
              whileTap={{ scale: 0.98 }}
              style={{
                padding: "10px 24px",
                borderRadius: "8px",
                border: "none",
                background: "#4f46e5",
                color: "#fff",
                fontWeight: "600",
                cursor: isSaving ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                minWidth: "120px",
                justifyContent: "center",
              }}
            >
              {isSaving && <Spinner />}
              {isSaving ? "Saving..." : "Save Changes"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// --- Main Component ---
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);

  // NEW: State for Toast and Confirmation
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [confirmation, setConfirmation] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // Hover state
  const [hoveredInfo, setHoveredInfo] = useState({
    user: null,
    pos: { x: 0, y: 0 },
  });

  // NEW: Helper to show toast
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/api/admin/users");
      setUsers(response.data.users || []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      showToast("Failed to fetch user data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateUser = (updatedUser) => {
    setUsers((users) =>
      users.map((u) => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u))
    );
    showToast("User updated successfully!", "success"); // <-- ADDED TOAST
  };

  // UPDATED: Opens confirmation modal
  const handleBlockUser = (userId, currentStatus) => {
    const action = currentStatus ? "suspend" : "activate";
    setConfirmation({
      isOpen: true,
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      message: `Are you sure you want to ${action} this user's account?`,
      confirmText: action.charAt(0).toUpperCase() + action.slice(1),
      confirmColor: currentStatus ? "#d97706" : "#059669",
      icon: currentStatus ? <FaBan size={20} /> : <FaCheckCircle size={20} />,
      onConfirm: async () => {
        // Async logic is now inside onConfirm
        try {
          const response = await apiClient.put(
            `/api/admin/users/${userId}/block`
          );
          setUsers((users) =>
            users.map((u) =>
              u.id === userId ? { ...u, isActive: response.data.isActive } : u
            )
          );
          showToast(`User ${action}d successfully!`, "success");
        } catch (error) {
          showToast(
            "Failed to update user status: " +
              (error.response?.data?.detail || error.message),
            "error"
          );
        }
      },
    });
  };

  // UPDATED: Opens confirmation modal
  const handleDeleteUser = (userId) => {
    setConfirmation({
      isOpen: true,
      title: "Delete User",
      message:
        "Are you sure you want to PERMANENTLY delete this user? This action cannot be undone.",
      confirmText: "Delete",
      confirmColor: "#dc2626",
      icon: <FaTrash size={18} />,
      onConfirm: async () => {
        try {
          await apiClient.delete(`/api/admin/users/${userId}`);
          setUsers((users) => users.filter((u) => u.id !== userId));
          showToast("User deleted successfully!", "success");
        } catch (error) {
          showToast(
            "Failed to delete user: " +
              (error.response?.data?.detail || error.message),
            "error"
          );
        }
      },
    });
  };

  // Handlers for hover effects (Unchanged)
  const handleUserEnter = (e, user) => {
    setHoveredInfo({ user, pos: { x: e.clientX, y: e.clientY } });
  };
  const handleUserMove = (e) => {
    setHoveredInfo((prev) => ({
      ...prev,
      pos: { x: e.clientX, y: e.clientY },
    }));
  };
  const handleUserLeave = () => {
    setHoveredInfo({ user: null, pos: { x: 0, y: 0 } });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 20px",
        backgroundColor: "#f8fafc",
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* --- NEW: Toast Rendering Area --- */}
      <AnimatePresence>
        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast((prev) => ({ ...prev, show: false }))}
          />
        )}
      </AnimatePresence>

      {/* --- NEW: Confirmation Modal Rendering Area --- */}
      <AnimatePresence>
        {confirmation.isOpen && (
          <ConfirmationModal
            isOpen={confirmation.isOpen}
            title={confirmation.title}
            message={confirmation.message}
            confirmText={confirmation.confirmText}
            confirmColor={confirmation.confirmColor}
            icon={confirmation.icon}
            onCancel={() => setConfirmation({ isOpen: false })}
            onConfirm={confirmation.onConfirm}
          />
        )}
      </AnimatePresence>

      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ marginBottom: "32px" }}
        >
          <h2
            style={{
              margin: "0",
              color: "#0f172a",
              fontSize: "28px",
              fontWeight: "800",
              letterSpacing: "-0.025em",
            }}
          >
            Users
          </h2>
          <p style={{ marginTop: "8px", color: "#64748b", fontSize: "16px" }}>
            Manage access and view user details.
          </p>
        </motion.div>

        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            boxShadow:
              "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
            overflow: "hidden",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "separate",
                borderSpacing: 0,
                textAlign: "left",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f8fafc" }}>
                  {["User", "Status", "Email", "Location", "Actions"].map(
                    (header, i) => (
                      <th
                        key={i}
                        style={{
                          padding: "16px 24px",
                          fontSize: "12px",
                          fontWeight: "700",
                          textTransform: "uppercase",
                          color: "#64748b",
                          letterSpacing: "0.05em",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {header}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <motion.tbody
                variants={tableContainerVariants}
                initial="hidden"
                animate="show"
                style={{ backgroundColor: "#fff" }}
              >
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      style={{ padding: "60px 0", textAlign: "center" }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "16px",
                          color: "#94a3b8",
                        }}
                      >
                        <Spinner />
                        <span>Loading user data...</span>
                      </div>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      style={{
                        padding: "40px",
                        textAlign: "center",
                        color: "#64748b",
                      }}
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <motion.tr
                      key={user.id}
                      variants={tableRowVariants}
                      whileHover={{ backgroundColor: "#f8fafc" }}
                      style={{ transition: "background-color 0.2s" }}
                    >
                      <td
                        style={{
                          padding: "16px 24px",
                          borderBottom: "1px solid #f1f5f9",
                          cursor: "help",
                        }}
                        onMouseEnter={(e) => handleUserEnter(e, user)}
                        onMouseMove={handleUserMove}
                        onMouseLeave={handleUserLeave}
                      >
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <div
                            style={{
                              width: "44px",
                              height: "44px",
                              borderRadius: "50%",
                              overflow: "hidden",
                              border: "2px solid #fff",
                              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                              marginRight: "16px",
                              backgroundColor: "#e2e8f0",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#94a3b8",
                            }}
                          >
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.fullName}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                                onError={(e) => {
                                  e.target.style.display = "none";
                                  e.target.nextSibling.style.display = "block";
                                }}
                              />
                            ) : (
                              <FaUserCircle size={28} />
                            )}
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: "600",
                                color: "#0f172a",
                                fontSize: "15px",
                              }}
                            >
                              {user.fullName}
                            </div>
                            <div style={{ fontSize: "13px", color: "#94a3b8" }}>
                              ID: #
                              {user.id
                                ? user.id.toString().padStart(4, "0")
                                : "---"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td
                        style={{
                          padding: "16px 24px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "4px 12px",
                            borderRadius: "9999px",
                            fontSize: "13px",
                            fontWeight: "600",
                            backgroundColor: user.isActive
                              ? "#dcfce7"
                              : "#fee2e2",
                            color: user.isActive ? "#15803d" : "#b91c1c",
                          }}
                        >
                          <span
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              backgroundColor: "currentColor",
                              marginRight: "8px",
                            }}
                          ></span>
                          {user.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          color: "#334155",
                          fontWeight: "500",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        {user.email}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          color: "#64748b",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        {user.address || (
                          <span
                            style={{ color: "#cbd5e1", fontStyle: "italic" }}
                          >
                            Not provided
                          </span>
                        )}
                      </td>

                      <td
                        style={{
                          padding: "16px 24px",
                          borderBottom: "1px solid #f1f5f9",
                        }}
                      >
                        <div style={{ display: "flex", gap: "10px" }}>
                          <ActionButton
                            onClick={() => setEditingUser(user)}
                            color="#4f46e5"
                            title="Edit details"
                          >
                            <FaEdit size={15} />
                          </ActionButton>
                          <ActionButton
                            onClick={() =>
                              handleBlockUser(user.id, user.isActive)
                            }
                            color={user.isActive ? "#d97706" : "#059669"}
                            title={
                              user.isActive ? "Suspend user" : "Activate user"
                            }
                          >
                            {user.isActive ? (
                              <FaBan size={15} />
                            ) : (
                              <FaCheckCircle size={15} />
                            )}
                          </ActionButton>
                          <ActionButton
                            onClick={() => handleDeleteUser(user.id)}
                            color="#dc2626"
                            title="Delete permanently"
                          >
                            <FaTrash size={15} />
                          </ActionButton>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </motion.tbody>
            </table>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {hoveredInfo.user && (
          <UserDetailCard user={hoveredInfo.user} position={hoveredInfo.pos} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingUser && (
          <EditUserModal
            user={editingUser}
            onClose={() => setEditingUser(null)}
            onSaveSuccess={handleUpdateUser}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminUsers;
