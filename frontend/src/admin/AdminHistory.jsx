/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "./apiClient";
// import { Toaster, toast } from "react-hot-toast"; // Removed react-hot-toast
import {
  Trash2,
  Eye,
  X,
  Package,
  Calendar,
  Mail,
  Tag,
  DollarSign,
  AlertTriangle,
  Search,
  Database,
  Globe,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  CheckCircle, // Added for toast/modal
  Ban, // Added for toast/modal
} from "lucide-react";

// --- Animation Variants (Copied from AdminUsers) ---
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

// --- Reusable Spinners (Copied from AdminUsers) ---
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

// --- NEW: Beautiful Toast Notification Component (Adapted from AdminUsers) ---
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";
  const color = isSuccess ? "#10b981" : "#ef4444"; // Green or Red
  const icon = isSuccess ? <CheckCircle size={18} /> : <Ban size={18} />;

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

// --- NEW: Confirmation Modal Component (Adapted from AdminUsers) ---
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

  // if (!isOpen) return null; // Handled by AnimatePresence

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
            {icon || <Ban size={20} />}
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

const AdminHistory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false); // Used for individual row delete state

  // --- NEW: State for Toast and Confirmation ---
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

  // --- NEW: Helper to show toast ---
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  // --- Helper function to fetch all user comparison histories from localStorage ---
  const fetchAllComparisonHistories = () => {
    const comparisonHistories = [];
    try {
      console.log("🔍 Scanning localStorage for comparison histories...");
      // Scan all localStorage keys
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        // Check if key matches comparisonHistory pattern
        if (key && key.startsWith("comparisonHistory_")) {
          try {
            const data = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(data)) {
              // Extract username from key (comparisonHistory_username)
              const username = key.replace("comparisonHistory_", "");
              console.log(`📝 Found comparison history for user: ${username} (${data.length} entries)`);
              // Transform each history entry to match admin history format
              data.forEach((entry, idx) => {
                // Handle timestamp - could be ISO string or number
                let timestamp = entry.timestamp;
                if (typeof timestamp === 'number') {
                  timestamp = new Date(timestamp).toISOString();
                } else if (!timestamp) {
                  timestamp = new Date().toISOString();
                }
                
                comparisonHistories.push({
                  _id: `local_${username}_${idx}_${timestamp}`,
                  name: entry.predictedProduct || "Unknown Product",
                  image: entry.image || null,
                  user_email: username !== "guest" ? username : "Guest User",
                  created_at: timestamp,
                  price: entry.lowestPriceData?.lowest_price || null,
                  source: entry.lowestPriceData?.site || null,
                  site: entry.lowestPriceData?.site || null,
                  product_url: entry.lowestPriceData?.product_url || null,
                  confidence: entry.confidence || null,
                  lowestPriceData: entry.lowestPriceData || null,
                  isLocalStorage: true, // Flag to identify localStorage entries
                  category: "Comparison History",
                });
              });
            } else {
              console.warn(`⚠️ Key ${key} is not an array:`, typeof data);
            }
          } catch (e) {
            console.warn(`❌ Failed to parse localStorage key ${key}:`, e);
          }
        }
      }
      console.log(`✅ Total comparison histories found: ${comparisonHistories.length}`);
    } catch (e) {
      console.error("❌ Error fetching comparison histories:", e);
    }
    return comparisonHistories;
  };

  // --- Fetch products ---
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        console.log("📊 Fetching products history from API...");
        const res = await apiClient.get("/api/admin/products-history");
        console.log("✅ API Response:", res.data);
        const apiProducts = res.data.products || [];
        console.log(`📦 Found ${apiProducts.length} products from API`);
        
        // Fetch comparison histories from localStorage
        const comparisonHistories = fetchAllComparisonHistories();
        console.log(`💾 Found ${comparisonHistories.length} comparison histories from localStorage`);
        
        // Merge API products with comparison histories
        // Sort by date (newest first)
        const allProducts = [...apiProducts, ...comparisonHistories].sort(
          (a, b) => {
            const dateA = new Date(a.created_at || 0);
            const dateB = new Date(b.created_at || 0);
            return dateB - dateA;
          }
        );
        
        console.log(`📊 Total products to display: ${allProducts.length}`);
        setProducts(allProducts);
      } catch (err) {
        console.error("❌ Error fetching history:", err);
        console.error("Error details:", err.response?.data);
        // Even if API fails, still try to load localStorage histories
        const comparisonHistories = fetchAllComparisonHistories();
        console.log(`💾 Loading ${comparisonHistories.length} comparison histories from localStorage only`);
        if (comparisonHistories.length > 0) {
          setProducts(comparisonHistories);
          showToast("Loaded comparison history from local storage", "success");
        } else {
          setError("Failed to load product history.");
          showToast("Could not load data. Please check your connection.", "error");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // --- UPDATED: Delete handlers ---
  const handleDelete = async (id) => {
    const product = products.find((p) => p._id === id);
    const isLocalStorage = product?.isLocalStorage;
    
    setConfirmation({
      isOpen: true,
      title: "Delete Record",
      message: isLocalStorage
        ? "Are you sure you want to permanently delete this comparison history entry from localStorage?"
        : "Are you sure you want to permanently delete this record?",
      confirmText: "Delete",
      confirmColor: "#DC2626", // Red
      icon: <Trash2 size={20} />,
      onConfirm: async () => {
        setIsDeleting(true); // Set loading state for the row
        try {
          if (isLocalStorage) {
            // Handle localStorage deletion
            // Extract username from id (format: local_username_index_timestamp)
            const parts = id.split("_");
            if (parts.length >= 3) {
              const username = parts[1];
              const historyKey = `comparisonHistory_${username}`;
              const historyData = JSON.parse(localStorage.getItem(historyKey) || "[]");
              
              // Find and remove the entry by matching created_at timestamp and product name
              const entryToDelete = products.find((p) => p._id === id);
              if (entryToDelete) {
                const filteredData = historyData.filter((entry) => {
                  const entryTimestamp = entry.timestamp || new Date(entry.created_at || 0).toISOString();
                  const entryProduct = entry.predictedProduct || "";
                  const deleteTimestamp = entryToDelete.created_at || "";
                  return !(
                    entryTimestamp === deleteTimestamp &&
                    entryProduct === entryToDelete.name
                  );
                });
                localStorage.setItem(historyKey, JSON.stringify(filteredData));
              }
            }
            setProducts((prev) => prev.filter((p) => p._id !== id));
            showToast("Comparison history deleted successfully", "success");
          } else {
            // Handle API deletion
            await apiClient.delete(`/api/admin/products-history/${id}`);
            setProducts((prev) => prev.filter((p) => p._id !== id));
            showToast("Record deleted successfully", "success");
          }
        } catch (err) {
          console.error(err);
          showToast("Failed to delete record", "error");
        } finally {
          setIsDeleting(false);
        }
      },
    });
  };

  const handleDeleteAll = async () => {
    setConfirmation({
      isOpen: true,
      title: "Critical: Wipe Database",
      message:
        "Are you sure you want to delete ALL history? This action cannot be undone!",
      confirmText: "Yes, Wipe All",
      confirmColor: "#DC2626", // Red
      icon: <AlertTriangle size={20} />,
      onConfirm: async () => {
        // Note: The modal's button has its own spinner, so we don't need isDeleting here
        // setIsDeleting(true);
        try {
          await apiClient.delete(`/api/admin/products-history`);
          setProducts([]);
          showToast("Database wiped successfully", "success");
        } catch (err) {
          console.error(err);
          showToast("Failed to wipe database", "error");
        } finally {
          // setIsDeleting(false);
        }
      },
    });
  };

  // --- Design System ---
  const colors = {
    bg: "#F3F4F6", // Gray 100
    card: "#FFFFFF",
    textPrimary: "#111827", // Gray 900
    textSecondary: "#6B7280", // Gray 500
    primary: "#4F46E5", // Indigo 600
    primaryLight: "#EEF2FF", // Indigo 50
    danger: "#DC2626", // Red 600
    dangerLight: "#FEE2E2", // Red 100
    border: "#E5E7EB", // Gray 200
  };

  const shadows = {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  };

  // --- Main Layout ---
  return (
    <div
      style={{
        padding: "40px",
        background: colors.bg,
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        color: colors.textPrimary,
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

      {/* Removed <Toaster /> */}

      {/* --- Header Section --- */}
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
            <h1
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                letterSpacing: "-0.025em",
                color: colors.textPrimary,
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <Database size={32} color={colors.primary} />
              Product History
            </h1>
            <p
              style={{
                color: colors.textSecondary,
                marginTop: "8px",
                fontSize: "1rem",
              }}
            >
              Manage and audit all user-submitted product data and comparison histories.
            </p>
          </div>

          {/* Stats Badge */}
          <div
            style={{
              background: colors.card,
              padding: "12px 24px",
              borderRadius: "12px",
              boxShadow: shadows.sm,
              display: "flex",
              alignItems: "center",
              gap: "12px",
              border: `1px solid ${colors.border}`,
            }}
          >
            <Package size={20} color={colors.primary} />
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  color: colors.textSecondary,
                  fontWeight: "700",
                }}
              >
                Total Records
              </div>
              <div
                style={{ fontSize: "1.5rem", fontWeight: "800", lineHeight: 1 }}
              >
                {loading ? "..." : products.length}
              </div>
            </div>
          </div>
        </div>

        {/* --- Actions Bar --- */}
        {products.length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "24px",
            }}
          >
            <motion.button
              whileHover={{ scale: 1.02, backgroundColor: "#EF4444" }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDeleteAll}
              // disabled={isDeleting} // Modal handles its own loading state
              style={{
                background: colors.danger,
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                boxShadow: shadows.sm,
                transition: "all 0.2s",
              }}
            >
              <AlertTriangle size={18} />
              {"Wipe Database"}
            </motion.button>
          </div>
        )}

        {/* --- Table Card --- */}
        <div
          style={{
            background: colors.card,
            borderRadius: "16px",
            boxShadow: shadows.md,
            border: `1px solid ${colors.border}`,
            overflow: "hidden",
          }}
        >
          {/* Loading Skeleton State */}
          {loading ? (
            <div style={{ padding: "24px" }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: "20px",
                    marginBottom: "16px",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      background: colors.bg,
                    }}
                    className="animate-pulse"
                  />
                  <div
                    style={{
                      flex: 1,
                      height: 20,
                      borderRadius: 4,
                      background: colors.bg,
                    }}
                    className="animate-pulse"
                  />
                  <div
                    style={{
                      width: 150,
                      height: 20,
                      borderRadius: 4,
                      background: colors.bg,
                    }}
                    className="animate-pulse"
                  />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                color: colors.danger,
              }}
            >
              <AlertTriangle
                size={40}
                style={{ marginBottom: "16px", opacity: 0.8 }}
              />
              <h3>{error}</h3>
            </div>
          ) : products.length === 0 ? (
            <EmptyState colors={colors} />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "800px",
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: "#F9FAFB",
                      borderBottom: `1px solid ${colors.border}`,
                    }}
                  >
                    {[
                      "Product",
                      "Submitted By",
                      "Date",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "16px 24px",
                          fontSize: "0.75rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          color: colors.textSecondary,
                          fontWeight: "700",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod, index) => (
                    <motion.tr
                      key={prod._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      style={{
                        borderBottom: `1px solid ${colors.border}`,
                        transition: "background 0.2s",
                      }}
                      whileHover={{ backgroundColor: "#F9FAFB" }}
                    >
                      <td style={{ padding: "16px 24px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                          }}
                        >
                          <div
                            style={{
                              width: "48px",
                              height: "48px",
                              borderRadius: "10px",
                              overflow: "hidden",
                              border: `1px solid ${colors.border}`,
                              background: colors.bg,
                              flexShrink: 0,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {prod.image ? (
                              <img
                                src={prod.image}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <Package
                                size={20}
                                color={colors.textSecondary}
                                opacity={0.5}
                              />
                            )}
                          </div>
                          <span
                            style={{
                              fontWeight: "600",
                              color: colors.textPrimary,
                            }}
                          >
                            {prod.name || "Unnamed Product"}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          color: colors.textSecondary,
                        }}
                      >
                        {prod.user_email}
                      </td>
                      <td
                        style={{
                          padding: "16px 24px",
                          color: colors.textSecondary,
                          fontSize: "0.9rem",
                        }}
                      >
                        {new Date(prod.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td style={{ padding: "16px 24px" }}>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <span
                            style={{
                              background: "#ECFDF5",
                              color: "#059669",
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "0.75rem",
                              fontWeight: "700",
                            }}
                          >
                            ACTIVE
                          </span>
                          {prod.isLocalStorage && (
                            <span
                              style={{
                                background: "#EFF6FF",
                                color: "#2563EB",
                                padding: "4px 10px",
                                borderRadius: "999px",
                                fontSize: "0.75rem",
                                fontWeight: "700",
                              }}
                              title="Comparison History from localStorage"
                            >
                              COMPARISON
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <ActionButton
                            icon={<Eye size={16} />}
                            label="View"
                            color={colors.primary}
                            bg={colors.primaryLight}
                            onClick={() => setSelectedProduct(prod)}
                          />
                          <ActionButton
                            icon={<Trash2 size={16} />}
                            label="Delete"
                            color={colors.danger}
                            bg={colors.dangerLight}
                            onClick={() => handleDelete(prod._id)}
                            disabled={isDeleting} // Disable row button if any delete is in progress
                          />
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

      {/* --- Professional Modal --- */}
      <AnimatePresence>
        {selectedProduct && (
          <Modal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            colors={colors}
            shadows={shadows}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// === Sub-components for cleaner code ===

const EmptyState = ({ colors }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    style={{
      padding: "80px 24px",
      textAlign: "center",
      color: colors.textSecondary,
    }}
  >
    <div
      style={{
        background: colors.bg,
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
      }}
    >
      <Search size={32} color={colors.textSecondary} />
    </div>
    <h3
      style={{
        fontSize: "1.25rem",
        fontWeight: "700",
        color: colors.textPrimary,
        marginBottom: "8px",
      }}
    >
      No records found
    </h3>
    <p style={{ maxWidth: "400px", margin: "0 auto" }}>
      The history database is currently empty. User uploads will appear here.
    </p>
  </motion.div>
);

const ActionButton = ({ icon, color, bg, onClick, disabled, label }) => (
  <motion.button
    whileHover={{ scale: 1.05, opacity: 0.9 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    disabled={disabled}
    title={label}
    style={{
      background: bg,
      color: color,
      border: "none",
      width: "36px",
      height: "36px",
      borderRadius: "8px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: disabled ? "default" : "pointer",
      opacity: disabled ? 0.5 : 1,
      transition: "0.2s ease",
    }}
  >
    {icon}
  </motion.button>
);

const Modal = ({ product, onClose, colors, shadows }) => {
  // Helper to determine site color (you can expand this list)
  const getSiteColor = (site) => {
    const s = site?.toLowerCase() || "";
    if (s.includes("amazon")) return "#FF9900";
    if (s.includes("flipkart")) return "#2874F0";
    if (s.includes("myntra")) return "#E13362";
    if (s.includes("ajio")) return "#2C4152";
    return colors.primary; // Default fallback
  };

  const siteColor = getSiteColor(product.source || product.site);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: colors.card,
          borderRadius: "24px",
          width: "100%",
          maxWidth: "900px",
          maxHeight: "90vh",
          overflow: "hidden",
          boxShadow: shadows.xl,
          display: "flex",
          flexDirection: "row",
          position: "relative",
        }}
      >
        {/* --- LEFT COL: Visuals --- */}
        <div
          style={{
            flex: "2",
            minWidth: "300px",
            background: "#F8FAFC",
            display: "flex",
            flexDirection: "column",
            borderRight: `1px solid ${colors.border}`,
          }}
        >
          {/* Main Image Area */}
          <div
            style={{
              flex: "1",
              position: "relative",
              padding: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "400px",
                  objectFit: "contain",
                  mixBlendMode: "multiply", // Helps remove white backgrounds on product images
                }}
              />
            ) : (
              <Package size={80} color={colors.border} />
            )}
          </div>

          {/* Price & Source Summary Banner */}
          <div
            style={{
              padding: "24px",
              background: colors.card,
              borderTop: `1px solid ${colors.border}`,
            }}
          >
            <div
              style={{
                fontSize: "0.9rem",
                color: colors.textSecondary,
                marginBottom: "8px",
                fontWeight: "600",
                textTransform: "uppercase",
              }}
            >
              {product.isLocalStorage ? "Lowest Price" : "Current Price"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "800",
                  color: colors.textPrimary,
                  lineHeight: 1,
                }}
              >
                ₹{product.isLocalStorage 
                  ? (product.lowestPriceData?.lowest_price || product.price || "0")
                  : (product.price || "0")}
              </div>
              {/* Source Badge */}
              {(product.source || product.site) && (
                <div
                  style={{
                    background: siteColor,
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "999px",
                    fontSize: "0.85rem",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Globe size={14} />
                  {product.source || product.site || "Unknown Site"}
                </div>
              )}
              {product.isLocalStorage && product.confidence && (
                <div
                  style={{
                    background: "#ECFDF5",
                    color: "#059669",
                    padding: "6px 12px",
                    borderRadius: "999px",
                    fontSize: "0.85rem",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <CheckCircle size={14} />
                  {product.confidence.toFixed(2)}% Confidence
                </div>
              )}
            </div>
          </div>
        </div>

        {/* --- RIGHT COL: Complete Details --- */}
        <div
          style={{
            flex: "3",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            maxHeight: "90vh",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "32px 32px 24px",
              borderBottom: `1px solid ${colors.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "start",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "12px",
                }}
              >
                <span
                  style={{
                    background: colors.primaryLight,
                    color: colors.primary,
                    padding: "4px 10px",
                    borderRadius: "6px",
                    fontSize: "0.75rem",
                    fontWeight: "700",
                    textTransform: "uppercase",
                  }}
                >
                  {product.category || "Uncategorized"}
                </span>
              </div>
              <h2
                style={{
                  fontSize: "1.8rem",
                  fontWeight: "800",
                  lineHeight: 1.2,
                  color: colors.textPrimary,
                  margin: 0,
                }}
              >
                {product.name}
              </h2>
            </div>
            <button
              onClick={onClose}
              style={{
                background: colors.bg,
                border: "none",
                padding: "8px",
                borderRadius: "50%",
                cursor: "pointer",
                color: colors.textSecondary,
                flexShrink: 0,
                marginLeft: "16px",
                transition: "0.2s",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.background = "#E5E7EB")
              }
              onMouseOut={(e) => (e.currentTarget.style.background = colors.bg)}
            >
              <X size={24} />
            </button>
          </div>

          {/* Scrollable Content */}
          <div style={{ padding: "32px", overflowY: "auto", flex: 1 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "24px",
                marginBottom: "32px",
              }}
            >
              <DetailItem
                icon={<Globe size={18} />}
                label="Source Website"
                value={product.source || product.site || "N/A"}
                colors={colors}
                highlight={siteColor}
              />
              <DetailItem
                icon={<Tag size={18} />}
                label="Product ID"
                value={product._id}
                colors={colors}
              />
              <DetailItem
                icon={<Mail size={18} />}
                label="Uploader"
                value={product.user_email}
                colors={colors}
              />
              <DetailItem
                icon={<Calendar size={18} />}
                label="Date Added"
                value={new Date(product.created_at).toLocaleDateString(
                  "en-US",
                  { year: "numeric", month: "long", day: "numeric" }
                )}
                colors={colors}
              />
              {product.isLocalStorage && product.confidence && (
                <DetailItem
                  icon={<CheckCircle size={18} />}
                  label="Confidence"
                  value={`${product.confidence.toFixed(2)}%`}
                  colors={colors}
                  highlight="#10b981"
                />
              )}
              {product.isLocalStorage && product.lowestPriceData?.lowest_price && (
                <DetailItem
                  icon={<DollarSign size={18} />}
                  label="Lowest Price"
                  value={`₹${product.lowestPriceData.lowest_price}`}
                  colors={colors}
                  highlight="#10b981"
                />
              )}
            </div>

            {/* Description Section */}
            {!product.isLocalStorage && (
              <div>
                <h4
                  style={{
                    fontSize: "1M",
                    fontWeight: "700",
                    color: colors.textPrimary,
                    marginBottom: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <FileText size={18} color={colors.primary} />
                  Product Description
                </h4>
                <p
                  style={{
                    lineHeight: "1.6",
                    color: colors.textSecondary,
                    background: "#F9FAFB",
                    padding: "20px",
                    borderRadius: "12px",
                    fontSize: "0.95rem",
                  }}
                >
                  {product.description ||
                    "No detailed description available for this product."}
                </p>
              </div>
            )}
            
            {/* Comparison History Details */}
            {product.isLocalStorage && product.lowestPriceData && (
              <div>
                <h4
                  style={{
                    fontSize: "1M",
                    fontWeight: "700",
                    color: colors.textPrimary,
                    marginBottom: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <FileText size={18} color={colors.primary} />
                  Price Comparison Details
                </h4>
                <div
                  style={{
                    background: "#F9FAFB",
                    padding: "20px",
                    borderRadius: "12px",
                    fontSize: "0.95rem",
                  }}
                >
                  {product.lowestPriceData.all_prices && product.lowestPriceData.all_prices.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {product.lowestPriceData.all_prices.map((priceItem, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: "12px",
                            background: "#fff",
                            borderRadius: "8px",
                            border: `1px solid ${colors.border}`,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: "600", color: colors.textPrimary }}>
                              {priceItem.site || "Unknown Site"}
                            </div>
                            {priceItem.rating && (
                              <div style={{ fontSize: "0.85rem", color: colors.textSecondary }}>
                                ⭐ {priceItem.rating}/5
                              </div>
                            )}
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontWeight: "700", color: colors.textPrimary, fontSize: "1.1rem" }}>
                              ₹{priceItem.price || "-"}
                            </div>
                            {priceItem.url && (
                              <a
                                href={priceItem.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  fontSize: "0.85rem",
                                  color: colors.primary,
                                  textDecoration: "none",
                                }}
                              >
                                View Product →
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ lineHeight: "1.6", color: colors.textSecondary }}>
                      No additional price comparison data available.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div
            style={{
              padding: "24px 32px",
              borderTop: `1px solid ${colors.border}`,
              background: "#F9FAFB",
              display: "flex",
              gap: "12px",
              justifyContent: "flex-end",
            }}
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              style={{
                padding: "12px 24px",
                borderRadius: "10px",
                background: "white",
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
                fontWeight: "600",
                cursor: "pointer",
                fontSize: "0.95rem",
              }}
            >
              Close
            </motion.button>

            {/* Only show if a URL exists in your data */}
            {(product.product_url || product.url) && (
              <motion.a
                href={product.product_url || product.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: "12px 24px",
                  borderRadius: "10px",
                  background: colors.textPrimary,
                  color: "white",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <ExternalLink size={16} />
                Visit {product.source || product.site || "Website"}
              </motion.a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// Updated DetailItem to support highlighting
const DetailItem = ({ icon, label, value, colors, highlight }) => (
  <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
    <div
      style={{
        padding: "10px",
        background: highlight ? `${highlight}15` : colors.bg,
        color: highlight || colors.textSecondary,
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          fontSize: "0.75rem",
          fontWeight: "700",
          textTransform: "uppercase",
          color: colors.textSecondary,
          marginBottom: "4px",
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "0.95rem",
          color: colors.textPrimary,
          fontWeight: "600",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          fontFamily: label === "Product ID" ? "monospace" : "inherit",
        }}
        title={value}
      >
        {value || "—"}
      </div>
    </div>
  </div>
);

export default AdminHistory;
