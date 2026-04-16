/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import apiClient from "./apiClient";

// --- Duotone Icons (Unchanged) ---
const DuotoneIcon = ({ iconKey, color, size = 32 }) => {
  const icons = {
    users: (
      <>
        <path
          d="M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="9"
          cy="7"
          r="4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 21v-2a4 4 0 0 0-3-3.87"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 3.13a4 4 0 0 1 0 7.75"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="7" r="4" fill={color} opacity="0.2" />
      </>
    ),
    products: (
      <>
        <path
          d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="3"
          y1="6"
          x2="21"
          y2="6"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 10a4 4 0 0 1-8 0"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"
          fill={color}
          opacity="0.15"
        />
      </>
    ),
    comparisons: (
      <>
        <line
          x1="18"
          y1="20"
          x2="18"
          y2="10"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="12"
          y1="20"
          x2="12"
          y2="4"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="6"
          y1="20"
          x2="6"
          y2="14"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 14 L12 4 L18 10 L18 20 L6 20 Z"
          fill={color}
          opacity="0.15"
          stroke="none"
        />
      </>
    ),
    admins: (
      <>
        <path
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
          fill={color}
          opacity="0.15"
        />
      </>
    ),
    report: (
      <>
        <path
          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="14 2 14 8 20 8"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="16"
          y1="13"
          x2="8"
          y2="13"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="16"
          y1="17"
          x2="8"
          y2="17"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="10 9 9 9 8 9"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
          fill={color}
          opacity="0.1"
        />
      </>
    ),
    download: (
      <path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    success: (
      <path
        d="M22 11.08V12a10 10 0 1 1-5.93-9.14"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="22 4 12 14.01 9 11.01" />
      </path>
    ),
    error: (
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2">
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </circle>
    ),
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      {icons[iconKey]}
    </svg>
  );
};

// --- NEW: Beautiful Toast Notification Component ---
const Toast = ({ message, type, onClose }) => {
  // Auto-dismiss after 4 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";
  const color = isSuccess ? "#10b981" : "#ef4444"; // Green or Red
  const iconKey = isSuccess ? "success" : "error";

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      style={styles.toastContainer}
    >
      <div style={{ ...styles.toastIconBox, backgroundColor: `${color}20` }}>
        {/* Simple inline SVG for toast icons to keep it self-contained if preferred, or use Duotone */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isSuccess ? (
            <polyline points="20 6 9 17 4 12" />
          ) : (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          )}
        </svg>
      </div>
      <span style={styles.toastMessage}>{message}</span>
      {/* Progress bar animation */}
      <motion.div
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 4, ease: "linear" }}
        style={{ ...styles.toastProgress, backgroundColor: color }}
      />
    </motion.div>
  );
};

// --- Helper: Convert JSON to CSV ---
const jsonToCsv = (items, columns) => {
  if (!items || items.length === 0) {
    return columns.join(",") + "\n";
  }
  
  const header = columns.join(",");
  const rows = items.map((item) =>
    columns
      .map((col) => {
        let val = item[col];
        // Handle null, undefined, or missing values
        if (val === null || val === undefined) {
          val = "";
        }
        // Convert to string and escape quotes
        const strVal = String(val).replace(/"/g, '""');
        return `"${strVal}"`;
      })
      .join(",")
  );
  return [header, ...rows].join("\n");
};

// --- Reusable Components (StatCard, ReportButton) ---
const StatCard = ({ title, value, iconKey, color, accentColor }) => {
  // Ensure value is a number, default to 0 if undefined/null
  const displayValue = typeof value === 'number' ? value : (value != null ? Number(value) : 0);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
      whileHover={{
        y: -5,
        scale: 1.02,
        boxShadow: `0 14px 30px -10px ${color}40`,
      }}
      style={{
        ...styles.card,
        background: `linear-gradient(145deg, #ffffff, ${accentColor}15)`,
      }}
    >
      <div style={{ ...styles.iconWrapper, backgroundColor: `${color}15` }}>
        <DuotoneIcon iconKey={iconKey} color={color} size={34} />
      </div>
      <div style={styles.cardContent}>
        <h3 style={{ ...styles.cardValue, color: "#2d3748" }}>
          {displayValue.toLocaleString()}
        </h3>
        <p style={styles.cardTitle}>{title}</p>
      </div>
      <div style={{ ...styles.pulseDot, backgroundColor: color }} />
    </motion.div>
  );
};

const ReportButton = ({ title, type, onClick, loading }) => (
  <motion.button
    whileHover={{ scale: 1.03, backgroundColor: "#f8fafc" }}
    whileTap={{ scale: 0.97 }}
    style={styles.reportBtn}
    onClick={() => onClick(type)}
    disabled={loading}
  >
    <div style={{ ...styles.iconWrapperSmall, backgroundColor: "#6366f120" }}>
      {loading ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          style={{
            width: 20,
            height: 20,
            border: "2px solid #6366f1",
            borderTopColor: "transparent",
            borderRadius: "50%",
          }}
        />
      ) : (
        <DuotoneIcon
          iconKey={type === "products" ? "download" : "report"}
          color="#6366f1"
          size={20}
        />
      )}
    </div>
    <span style={{ fontWeight: 600, color: "#475569" }}>{title}</span>
  </motion.button>
);

// ================= MAIN COMPONENT =================
const AdminHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateTime, setDateTime] = useState(new Date());
  const [todayComparisons, setTodayComparisons] = useState([]);
  const [loadingToday, setLoadingToday] = useState(true);
  const [allProducts, setAllProducts] = useState([]);
  const [loadingAllProducts, setLoadingAllProducts] = useState(true);
  const [reportLoading, setReportLoading] = useState({
    users: false,
    products: false,
  });

  // Toast State
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // Helper to show toast
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.get("/api/admin/stats");
        console.log("📊 Stats API Response:", response.data);
        console.log("📊 Total Products:", response.data?.total_products);
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
        console.error("Error details:", error.response?.data);
        setToast({
          show: true,
          message: "Failed to load dashboard statistics. Please refresh the page.",
          type: "error",
        });
        // Set default stats to prevent UI breaking
        setStats({
          total_users: 0,
          total_products: 0,
          total_admins: 0,
          comparisons_today: 0,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch today's comparisons
  useEffect(() => {
    const fetchTodayComparisons = async () => {
      try {
        setLoadingToday(true);
        console.log("📅 Fetching today's comparisons...");
        
        // Fetch from API
        const apiRes = await apiClient.get("/api/admin/comparisons-today");
        const apiProducts = apiRes.data.products || [];
        console.log(`📦 Found ${apiProducts.length} comparisons from API today`);
        
        // Fetch from localStorage - filter by today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const comparisonHistories = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("comparisonHistory_")) {
            try {
              const data = JSON.parse(localStorage.getItem(key));
              if (Array.isArray(data)) {
                const username = key.replace("comparisonHistory_", "");
                data.forEach((entry) => {
                  let timestamp = entry.timestamp;
                  if (typeof timestamp === 'number') {
                    timestamp = new Date(timestamp);
                  } else if (typeof timestamp === 'string') {
                    timestamp = new Date(timestamp);
                  } else {
                    return; // Skip if no valid timestamp
                  }
                  
                  // Check if entry is from today
                  if (timestamp >= today && timestamp < tomorrow) {
                    comparisonHistories.push({
                      _id: `local_${username}_${timestamp.getTime()}`,
                      name: entry.predictedProduct || "Unknown Product",
                      image: entry.image || null,
                      user_email: username !== "guest" ? username : "Guest User",
                      created_at: timestamp.toISOString(),
                      price: entry.lowestPriceData?.lowest_price || null,
                      site: entry.lowestPriceData?.site || null,
                      confidence: entry.confidence || null,
                      isLocalStorage: true,
                    });
                  }
                });
              }
            } catch (e) {
              console.warn(`Failed to parse localStorage key ${key}:`, e);
            }
          }
        }
        
        console.log(`💾 Found ${comparisonHistories.length} comparisons from localStorage today`);
        
        // Merge and sort by time (newest first)
        const allToday = [...apiProducts, ...comparisonHistories].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        
        console.log(`📊 Total today's comparisons: ${allToday.length}`);
        setTodayComparisons(allToday);
      } catch (error) {
        console.error("Failed to fetch today's comparisons:", error);
        // Still try to load from localStorage
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const comparisonHistories = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("comparisonHistory_")) {
            try {
              const data = JSON.parse(localStorage.getItem(key));
              if (Array.isArray(data)) {
                const username = key.replace("comparisonHistory_", "");
                data.forEach((entry) => {
                  let timestamp = entry.timestamp;
                  if (typeof timestamp === 'number') {
                    timestamp = new Date(timestamp);
                  } else if (typeof timestamp === 'string') {
                    timestamp = new Date(timestamp);
                  } else {
                    return;
                  }
                  
                  if (timestamp >= today && timestamp < tomorrow) {
                    comparisonHistories.push({
                      _id: `local_${username}_${timestamp.getTime()}`,
                      name: entry.predictedProduct || "Unknown Product",
                      image: entry.image || null,
                      user_email: username !== "guest" ? username : "Guest User",
                      created_at: timestamp.toISOString(),
                      price: entry.lowestPriceData?.lowest_price || null,
                      site: entry.lowestPriceData?.site || null,
                      confidence: entry.confidence || null,
                      isLocalStorage: true,
                    });
                  }
                });
              }
            } catch (e) {
              console.warn(`Failed to parse localStorage key ${key}:`, e);
            }
          }
        }
        setTodayComparisons(comparisonHistories);
      } finally {
        setLoadingToday(false);
      }
    };
    fetchTodayComparisons();
  }, []);

  // Fetch all products (from both API and localStorage)
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        setLoadingAllProducts(true);
        console.log("📊 Fetching all products...");
        
        // Fetch from API
        let apiProducts = [];
        try {
          const res = await apiClient.get("/api/admin/products-history");
          apiProducts = res.data.products || [];
          console.log(`📦 Found ${apiProducts.length} products from API`);
        } catch (apiError) {
          console.warn("⚠️ Failed to fetch products from API:", apiError);
        }
        
        // Fetch from localStorage - all comparison histories
        const comparisonHistories = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("comparisonHistory_")) {
            try {
              const data = JSON.parse(localStorage.getItem(key));
              if (Array.isArray(data)) {
                const username = key.replace("comparisonHistory_", "");
                data.forEach((entry, idx) => {
                  let timestamp = entry.timestamp;
                  if (typeof timestamp === 'number') {
                    timestamp = new Date(timestamp).toISOString();
                  } else if (typeof timestamp === 'string') {
                    timestamp = new Date(timestamp).toISOString();
                  } else {
                    timestamp = new Date().toISOString();
                  }
                  
                  comparisonHistories.push({
                    _id: `local_${username}_${idx}_${timestamp}`,
                    name: entry.predictedProduct || "Unknown Product",
                    image: entry.image || null,
                    user_email: username !== "guest" ? username : "Guest User",
                    created_at: timestamp,
                    price: entry.lowestPriceData?.lowest_price || null,
                    site: entry.lowestPriceData?.site || null,
                    confidence: entry.confidence || null,
                    isLocalStorage: true,
                  });
                });
              }
            } catch (e) {
              console.warn(`Failed to parse localStorage key ${key}:`, e);
            }
          }
        }
        
        console.log(`💾 Found ${comparisonHistories.length} products from localStorage`);
        
        // Merge all products
        const allProductsMerged = [...apiProducts, ...comparisonHistories];
        console.log(`📊 Total products: ${allProductsMerged.length}`);
        setAllProducts(allProductsMerged);
      } catch (error) {
        console.error("Failed to fetch all products:", error);
        // Still try to load from localStorage
        const comparisonHistories = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith("comparisonHistory_")) {
            try {
              const data = JSON.parse(localStorage.getItem(key));
              if (Array.isArray(data)) {
                const username = key.replace("comparisonHistory_", "");
                data.forEach((entry, idx) => {
                  let timestamp = entry.timestamp;
                  if (typeof timestamp === 'number') {
                    timestamp = new Date(timestamp).toISOString();
                  } else if (typeof timestamp === 'string') {
                    timestamp = new Date(timestamp).toISOString();
                  } else {
                    timestamp = new Date().toISOString();
                  }
                  
                  comparisonHistories.push({
                    _id: `local_${username}_${idx}_${timestamp}`,
                    name: entry.predictedProduct || "Unknown Product",
                    image: entry.image || null,
                    user_email: username !== "guest" ? username : "Guest User",
                    created_at: timestamp,
                    price: entry.lowestPriceData?.lowest_price || null,
                    site: entry.lowestPriceData?.site || null,
                    confidence: entry.confidence || null,
                    isLocalStorage: true,
                  });
                });
              }
            } catch (e) {
              console.warn(`Failed to parse localStorage key ${key}:`, e);
            }
          }
        }
        setAllProducts(comparisonHistories);
      } finally {
        setLoadingAllProducts(false);
      }
    };
    fetchAllProducts();
  }, []);

  const handleGenerateReport = async (type) => {
    try {
      setReportLoading((prev) => ({ ...prev, [type]: true }));
      let data = [];
      let columns = [];
      let filename = "report.csv";

      // Simulate slight delay for better UX interaction if API is too fast
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (type === "users") {
        const res = await apiClient.get("/api/admin/users");
        data = res.data.users.map((user) => ({
          ...user,
          dob: user.dob
            ? new Date(user.dob).toLocaleDateString("en-GB")
            : "N/A",
        }));
        columns = [
          "id",
          "fullName",
          "email",
          "gender",
          "dob",
          "address",
          "isActive",
        ];
        filename = "users_report.csv";
      } else if (type === "products") {
        // Try to get products from API first
        let apiProducts = [];
        try {
          const res = await apiClient.get("/api/admin/products-history");
          console.log("Products API response:", res.data);
          
          // Handle different response structures
          if (Array.isArray(res.data)) {
            apiProducts = res.data;
          } else if (res.data?.products) {
            apiProducts = res.data.products;
          } else if (res.data?.data?.products) {
            apiProducts = res.data.data.products;
          }
        } catch (apiError) {
          console.warn("Failed to fetch products from API:", apiError);
        }
        
        // Also get products from localStorage as fallback
        let localStorageProducts = [];
        try {
          // Check for uploadedProducts in localStorage
          const uploadedProducts = JSON.parse(localStorage.getItem("uploadedProducts") || "[]");
          if (Array.isArray(uploadedProducts) && uploadedProducts.length > 0) {
            localStorageProducts = uploadedProducts;
          }
          
          // Also check for comparison histories
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith("comparisonHistory_")) {
              try {
                const history = JSON.parse(localStorage.getItem(key) || "[]");
                if (Array.isArray(history)) {
                  localStorageProducts = [...localStorageProducts, ...history];
                }
              } catch (e) {
                console.warn(`Failed to parse ${key}:`, e);
              }
            }
          }
        } catch (localError) {
          console.warn("Failed to get products from localStorage:", localError);
        }
        
        // Combine API and localStorage products, remove duplicates by URL
        const allProductsMap = new Map();
        
        // Add API products first
        apiProducts.forEach(product => {
          const key = product.url || product.product_url || `${product.name}_${product.site}`;
          if (key && !allProductsMap.has(key)) {
            allProductsMap.set(key, product);
          }
        });
        
        // Add localStorage products (don't overwrite API products)
        localStorageProducts.forEach(product => {
          const key = product.url || product.product_url || `${product.name}_${product.site}`;
          if (key && !allProductsMap.has(key)) {
            allProductsMap.set(key, product);
          }
        });
        
        data = Array.from(allProductsMap.values());
        console.log(`Found ${apiProducts.length} products from API, ${localStorageProducts.length} from localStorage, ${data.length} total unique products`);
        
        columns = [
          "_id",
          "name",
          "category",
          "price",
          "original_price",
          "discount",
          "rating",
          "site",
          "url",
        ];
        filename = "products_report.csv";
      }

      if (data && data.length > 0) {
        try {
          const csv = jsonToCsv(data, columns);
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", filename);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          // SUCCESS TOAST
          showToast(
            `${
              type === "users" ? "Users" : "Products"
            } report downloaded successfully!`,
            "success"
          );
        } catch (csvError) {
          console.error("CSV generation error:", csvError);
          showToast(
            `Failed to generate CSV file: ${csvError.message}`,
            "error"
          );
        }
      } else {
        showToast("No data available to generate report.", "error");
      }
    } catch (error) {
      console.error(`Failed to generate ${type} report:`, error);
      // ERROR TOAST with more specific error message
      const errorMessage = error.response?.data?.detail || error.message || "Unknown error";
      showToast(
        `Failed to generate ${type} report: ${errorMessage}`,
        "error"
      );
    } finally {
      setReportLoading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const statConfig = [
    {
      key: "total_users",
      title: "Total Users",
      iconKey: "users",
      color: "#4f46e5",
      accentColor: "#818cf8",
    },
    {
      key: "total_products",
      title: "Total Products",
      iconKey: "products",
      color: "#059669",
      accentColor: "#34d399",
    },
    {
      key: "comparisons_today",
      title: "Comparisons Today",
      iconKey: "comparisons",
      color: "#f59e0b",
      accentColor: "#fbbf24",
    },
    {
      key: "total_admins",
      title: "Admins",
      iconKey: "admins",
      color: "#db2777",
      accentColor: "#f472b6",
    },
  ];

  return (
    <div style={styles.pageContainer}>
      {/* Toast Rendering Area - Fixed Position */}
      <AnimatePresence>
        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast((prev) => ({ ...prev, show: false }))}
          />
        )}
      </AnimatePresence>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            style={styles.title}
          >
            Admin Dashboard
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={styles.subtitle}
          >
            Welcome back, Admin. Here's what's happening today.
          </motion.p>
        </div>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={styles.dateTimeWidget}
        >
          <div style={styles.datePill}>
            {dateTime.toLocaleDateString("en-US", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </div>
          <div style={styles.timeDisplay}>
            {dateTime.toLocaleTimeString("en-US", {
              hour12: true,
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </motion.div>
      </div>

      {/* STATS GRID */}
      <div style={styles.gridContainer}>
        {loading
          ? Array(4)
              .fill(0)
              .map((_, i) => <div key={i} style={styles.skeletonCard} />)
          : statConfig.map((item) => {
              // Use todayComparisons.length for comparisons_today to include both API and localStorage data
              // Use allProducts.length for total_products to include both API and localStorage data
              let value;
              if (item.key === "comparisons_today") {
                value = loadingToday ? 0 : todayComparisons.length;
              } else if (item.key === "total_products") {
                value = loadingAllProducts ? 0 : allProducts.length;
              } else {
                value = stats?.[item.key];
              }
              console.log(`📈 Rendering ${item.key}:`, value);
              return (
                <StatCard
                  key={item.key}
                  title={item.title}
                  value={value}
                  iconKey={item.iconKey}
                  color={item.color}
                  accentColor={item.accentColor}
                />
              );
            })}
      </div>

      {/* TODAY'S COMPARISONS SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={styles.contentCard}
      >
        <div style={styles.cardHeader}>
          <DuotoneIcon iconKey="comparisons" color="#f59e0b" size={24} />
          <h3 style={styles.sectionTitle}>Today's Comparisons</h3>
          <span
            style={{
              marginLeft: "auto",
              background: "#fef3c7",
              color: "#92400e",
              padding: "4px 12px",
              borderRadius: "12px",
              fontSize: "0.875rem",
              fontWeight: "700",
            }}
          >
            {loadingToday ? "..." : todayComparisons.length}
          </span>
        </div>
        <p style={styles.sectionDesc}>
          Recent product comparisons made today.
        </p>
        {loadingToday ? (
          <div style={{ padding: "20px", textAlign: "center" }}>
            <div style={styles.skeletonCard} />
          </div>
        ) : todayComparisons.length === 0 ? (
          <div
            style={{
              padding: "40px",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            <p style={{ fontSize: "1rem", margin: 0 }}>
              No comparisons made today yet.
            </p>
          </div>
        ) : (
          <div style={styles.comparisonsGrid}>
            {todayComparisons.slice(0, 6).map((comp, idx) => (
              <motion.div
                key={comp._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4, boxShadow: "0 8px 16px rgba(0,0,0,0.1)" }}
                style={styles.comparisonCard}
              >
                {comp.image && (
                  <div style={styles.comparisonImage}>
                    <img
                      src={comp.image}
                      alt={comp.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                )}
                <div style={styles.comparisonContent}>
                  <h4
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: "700",
                      color: "#1e293b",
                      margin: "0 0 8px 0",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {comp.name}
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "4px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "#64748b",
                      }}
                    >
                      {comp.user_email}
                    </span>
                    {comp.confidence && (
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "#059669",
                          fontWeight: "600",
                        }}
                      >
                        {comp.confidence.toFixed(0)}%
                      </span>
                    )}
                  </div>
                  {comp.price && (
                    <div
                      style={{
                        fontSize: "1.1rem",
                        fontWeight: "800",
                        color: "#059669",
                        marginTop: "4px",
                      }}
                    >
                      ₹{comp.price}
                    </div>
                  )}
                  {comp.site && (
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "#64748b",
                        marginTop: "4px",
                      }}
                    >
                      {comp.site}
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: "#94a3b8",
                      marginTop: "8px",
                    }}
                  >
                    {new Date(comp.created_at).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
        {todayComparisons.length > 6 && (
          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                // Navigate to history page - you can implement navigation here
                window.location.href = "#history";
              }}
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                background: "#fff",
                color: "#6366f1",
                fontWeight: "600",
                cursor: "pointer",
                fontSize: "0.875rem",
              }}
            >
              View All ({todayComparisons.length})
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* REPORT SECTION */}
      <div style={styles.lowerSectionGrid}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={styles.contentCard}
        >
          <div style={styles.cardHeader}>
            <DuotoneIcon iconKey="report" color="#6366f1" size={24} />
            <h3 style={styles.sectionTitle}>Generate Reports</h3>
          </div>
          <p style={styles.sectionDesc}>
            Export latest system data for analysis.
          </p>
          <div style={styles.reportGrid}>
            <ReportButton
              title="Export Users CSV"
              type="users"
              loading={reportLoading.users}
              onClick={handleGenerateReport}
            />
            <ReportButton
              title="Export Products CSV"
              type="products"
              loading={reportLoading.products}
              onClick={handleGenerateReport}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// --- STYLES ---
const styles = {
  // ... (All previous styles remain the same, adding new Toast styles below) ...
  pageContainer: {
    padding: "40px 5%",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
    fontFamily: "'Inter', sans-serif",
    color: "#1e293b",
    position: "relative",
  }, // ensure relative for toast absolute positioning if needed, though fixed is better
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "40px",
    flexWrap: "wrap",
    gap: "20px",
  },
  title: {
    fontSize: "32px",
    fontWeight: "800",
    color: "#0f172a",
    margin: "0 0 8px 0",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: "16px",
    color: "#64748b",
    fontWeight: "500",
    margin: 0,
  },
  dateTimeWidget: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
  },
  datePill: {
    backgroundColor: "#f5f0e8",
    color: "#715d4c",
    fontWeight: "700",
    fontSize: "14px",
    padding: "6px 16px",
    borderRadius: "20px",
    marginBottom: "8px",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  timeDisplay: {
    fontSize: "32px",
    fontWeight: "800",
    fontVariantNumeric: "tabular-nums",
    color: "rgb(195, 111, 63)",
    lineHeight: 1,
  },
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "24px",
    marginBottom: "30px",
  },
  card: {
    position: "relative",
    borderRadius: "24px",
    padding: "24px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05), 0 5px 15px rgba(0,0,0,0.05)",
    display: "flex",
    alignItems: "center",
    cursor: "default",
    border: "1px solid rgba(255,255,255,0.8)",
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  iconWrapper: {
    width: "64px",
    height: "64px",
    borderRadius: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: "20px",
    flexShrink: 0,
  },
  cardContent: { display: "flex", flexDirection: "column", zIndex: 2 },
  cardValue: { fontSize: "28px", fontWeight: "800", margin: "0 0 4px 0" },
  cardTitle: {
    fontSize: "14px",
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  pulseDot: {
    position: "absolute",
    top: "20px",
    right: "20px",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    opacity: 0.5,
  },
  lowerSectionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
  },
  contentCard: {
    padding: "24px",
    background: "#ffffff",
    borderRadius: "20px",
    boxShadow:
      "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "700",
    margin: 0,
    color: "#1e293b",
  },
  sectionDesc: { fontSize: "14px", color: "#64748b", marginBottom: "20px" },
  reportGrid: { display: "flex", gap: "16px", flexWrap: "wrap" },
  reportBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 20px",
    borderRadius: "14px",
    background: "#fff",
    border: "1px solid #e2e8f0",
    cursor: "pointer",
    fontWeight: 600,
    color: "#334155",
    minWidth: "200px",
    justifyContent: "center",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s",
  },
  iconWrapperSmall: {
    width: "32px",
    height: "32px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  skeletonCard: {
    backgroundColor: "#e2e8f0",
    height: "116px",
    borderRadius: "24px",
    animation: "pulse 1.5s ease-in-out infinite",
  },
  comparisonsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },
  comparisonCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    transition: "all 0.2s",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
  },
  comparisonImage: {
    width: "100%",
    height: "120px",
    borderRadius: "12px",
    overflow: "hidden",
    marginBottom: "12px",
    background: "#f8fafc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  comparisonContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },

  // --- NEW TOAST STYLES ---
  toastContainer: {
    position: "fixed",
    bottom: "30px",
    // Center horizontally:
    left: "50%",
    marginLeft: "-175px", // Half of width (350/2) to true center
    width: "350px",
    maxWidth: "90vw", // Responsive for mobile
    backgroundColor: "rgba(255, 255, 255, 0.95)", // Glassmorphism base
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    padding: "16px 20px",
    borderRadius: "16px",
    boxShadow:
      "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0,0,0,0.05)", // Deep sleek shadow + thin border ring
    display: "flex",
    alignItems: "center",
    gap: "15px",
    zIndex: 9999,
    overflow: "hidden", // For the progress bar
  },
  toastIconBox: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  toastMessage: {
    color: "#1e293b",
    fontSize: "14px",
    fontWeight: "600",
    flexGrow: 1,
  },
  toastProgress: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: "3px",
    opacity: 0.7,
  },
};

// Ensure keyframes are injected
if (typeof document !== "undefined") {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = `@keyframes pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 0.3; } }`;
  if (!document.getElementById("dynamic-styles")) {
    styleSheet.id = "dynamic-styles";
    document.head.appendChild(styleSheet);
  }
}

export default AdminHome;
