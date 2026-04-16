/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "./apiClient";
import {
  FaUserShield,
  FaPlus,
  FaTrash,
  FaEdit,
  FaCheckCircle,
  FaTimes,
  FaUser,
  FaEnvelope,
  FaCalendar,
} from "react-icons/fa";

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";
  const color = isSuccess ? "#10b981" : "#ef4444";
  const icon = isSuccess ? <FaCheckCircle size={18} /> : <FaTimes size={18} />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={{
        position: "fixed",
        bottom: "30px",
        left: "50%",
        marginLeft: "-175px",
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
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          backgroundColor: `${color}20`,
          color: color,
        }}
      >
        {icon}
      </div>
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
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: "3px",
          opacity: 0.7,
          backgroundColor: color,
        }}
      />
    </motion.div>
  );
};

// Confirmation Modal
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
      onCancel();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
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
        initial={{ y: "-50px", opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: "20px", opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 500 }}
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
            {icon || <FaTrash size={20} />}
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
            {isConfirming && (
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
            )}
            {isConfirming ? "Processing..." : confirmText || "Confirm"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Create Admin Modal
const CreateAdminModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    registrationKey: "",
  });
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (!formData.registrationKey) {
      setError("Registration key is required");
      return;
    }

    setIsCreating(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("password", formData.password);
      formDataToSend.append("registration_key", formData.registrationKey);
      
      await apiClient.post("/api/admin/admins/create", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      onSuccess();
      onClose();
      setFormData({ name: "", email: "", password: "", confirmPassword: "", registrationKey: "" });
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create admin");
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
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
        initial={{ y: "-50px", opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: "20px", opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 500 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: "16px",
          width: "100%",
          maxWidth: "500px",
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
            Create New Admin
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

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Full Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Password
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "#374151",
              }}
            >
              Registration Key
            </label>
            <input
              type="text"
              required
              value={formData.registrationKey}
              onChange={(e) => setFormData({ ...formData, registrationKey: e.target.value })}
              placeholder="Enter admin registration key"
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
            />
            <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px", marginBottom: 0 }}>
              Registration key is required to create an admin account
            </p>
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
              disabled={isCreating}
              whileHover={{ backgroundColor: "#4338ca" }}
              whileTap={{ scale: 0.98 }}
              style={{
                padding: "10px 24px",
                borderRadius: "8px",
                border: "none",
                background: "#4f46e5",
                color: "#fff",
                fontWeight: "600",
                cursor: isCreating ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                minWidth: "120px",
                justifyContent: "center",
              }}
            >
              {isCreating && (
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
              )}
              {isCreating ? "Creating..." : "Create Admin"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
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

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/api/admin/admins");
      setAdmins(response.data.admins || []);
    } catch (error) {
      console.error("Failed to fetch admins:", error);
      showToast("Failed to load admin list", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAdmin = (adminId, adminEmail) => {
    setConfirmation({
      isOpen: true,
      title: "Delete Admin",
      message: `Are you sure you want to permanently delete admin "${adminEmail}"? This action cannot be undone.`,
      confirmText: "Delete",
      confirmColor: "#dc2626",
      icon: <FaTrash size={20} />,
      onConfirm: async () => {
        try {
          await apiClient.delete(`/api/admin/admins/${adminId}`);
          setAdmins((prev) => prev.filter((a) => a.id !== adminId));
          showToast("Admin deleted successfully", "success");
        } catch (error) {
          showToast(error.response?.data?.detail || "Failed to delete admin", "error");
        }
      },
    });
  };

  const handleCreateSuccess = () => {
    showToast("Admin created successfully", "success");
    // Refresh the admin list
    fetchAdmins();
  };

  return (
    <div
      style={{
        padding: "40px 5%",
        backgroundColor: "#f8fafc",
        minHeight: "100vh",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <AnimatePresence>
        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast((prev) => ({ ...prev, show: false }))}
          />
        )}
      </AnimatePresence>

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

      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "32px",
                fontWeight: "800",
                color: "#0f172a",
                margin: "0 0 8px 0",
                letterSpacing: "-0.025em",
              }}
            >
              Admin Management
            </h2>
            <p style={{ fontSize: "16px", color: "#64748b", margin: 0 }}>
              Manage system administrators and their access
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "#4338ca" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: "12px 24px",
              borderRadius: "10px",
              border: "none",
              background: "#4f46e5",
              color: "#fff",
              fontWeight: "600",
              fontSize: "15px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <FaPlus size={18} />
            Create Admin
          </motion.button>
        </div>

        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: "16px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                style={{
                  width: "40px",
                  height: "40px",
                  border: "4px solid #e5e7eb",
                  borderTop: "4px solid #4f46e5",
                  borderRadius: "50%",
                  margin: "0 auto 16px",
                }}
              />
              <p style={{ color: "#64748b" }}>Loading admins...</p>
            </div>
          ) : admins.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#64748b" }}>
              <FaUserShield size={48} style={{ marginBottom: "16px", opacity: 0.5 }} />
              <p>No admins found</p>
            </div>
          ) : (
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
                    {["Admin", "Email", "Created", "Status", "Actions"].map((header) => (
                      <th
                        key={header}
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
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin, index) => (
                    <motion.tr
                      key={admin.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ backgroundColor: "#f8fafc" }}
                      style={{
                        borderBottom: "1px solid #f1f5f9",
                        transition: "background-color 0.2s",
                      }}
                    >
                      <td style={{ padding: "16px 24px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "50%",
                              backgroundColor: "#6366f120",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#6366f1",
                            }}
                          >
                            <FaUserShield size={18} />
                          </div>
                          <span style={{ fontWeight: "600", color: "#1e293b" }}>
                            {admin.name}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px", color: "#64748b" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <FaEnvelope size={14} />
                          {admin.email}
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px", color: "#64748b" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <FaCalendar size={14} />
                          {new Date(admin.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "4px 12px",
                            borderRadius: "9999px",
                            fontSize: "13px",
                            fontWeight: "600",
                            backgroundColor: admin.isActive ? "#dcfce7" : "#fee2e2",
                            color: admin.isActive ? "#15803d" : "#b91c1c",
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
                          />
                          {admin.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={{ padding: "16px 24px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <motion.button
                            whileHover={{ scale: 1.05, backgroundColor: "#fee2e2" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDeleteAdmin(admin.id, admin.email)}
                            style={{
                              padding: "8px",
                              borderRadius: "8px",
                              border: "1px solid #e5e7eb",
                              background: "#fff",
                              color: "#dc2626",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            title="Delete admin"
                          >
                            <FaTrash size={14} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showCreateModal && (
          <CreateAdminModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={handleCreateSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminManagement;

