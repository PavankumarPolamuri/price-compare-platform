/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  LabelList,
} from "recharts";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import apiClient from "./apiClient";
import { motion } from "framer-motion";

// --- LEAFLET ICON FIX ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#06b6d4",
];
const CARD_SHADOW =
  "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)";

// --- HELPER FUNCTIONS ---
const normalizeGender = (val) => {
  if (!val) return "Unknown";
  const str = String(val).trim().toLowerCase();
  if (["male", "m", "man", "boy", "gentleman"].includes(str)) return "Male";
  if (["female", "f", "woman", "girl", "lady"].includes(str)) return "Female";
  return "Other";
};

const calculateAge = (dobString) => {
  if (!dobString) return null;
  const birthday = new Date(dobString);
  if (isNaN(birthday.getTime())) return null;
  const ageDifMs = Date.now() - birthday.getTime();
  const ageDate = new Date(ageDifMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

const groupBy = (array, key) => {
  return array.reduce((acc, obj) => {
    let val = obj[key] ? String(obj[key]).trim().toLowerCase() : "Other";
    if (val !== "Other") val = val.charAt(0).toUpperCase() + val.slice(1);
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});
};

// --- NEW: GEOCODING HELPER ---
// ⚠️ WARNING: This uses a free API (Nominatim). It is slow and rate-limited.
// DO NOT use this for hundreds of users at once in production.
const geocodeAddress = async (address) => {
  if (!address || address === "-") return null;
  try {
    // We add a 1-second delay to respect free API rate limits
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}`
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (e) {
    console.warn("Geocoding failed for:", address);
  }
  return null;
};

// --- CUSTOM COMPONENTS ---
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          backgroundColor: "#1f2937",
          border: "none",
          borderRadius: "8px",
          padding: "12px 16px",
          boxShadow:
            "0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)",
        }}
      >
        <p
          style={{
            color: "#9ca3af",
            fontSize: "12px",
            marginBottom: "4px",
            fontWeight: 600,
          }}
        >
          {label}
        </p>
        <p
          style={{
            color: "#fff",
            fontSize: "16px",
            fontWeight: 700,
            margin: 0,
          }}
        >
          {`${payload[0].value.toLocaleString()} entries`}
        </p>
      </div>
    );
  }
  return null;
};

const LoadingState = ({ message = "Loading Analytics..." }) => (
  <div
    style={{
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#f8fafc",
    }}
  >
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
      style={{
        width: "60px",
        height: "60px",
        border: "6px solid rgba(99, 102, 241, 0.2)",
        borderTopColor: "#6366f1",
        borderRadius: "50%",
      }}
    />
    <p
      style={{
        marginTop: "20px",
        color: "#64748b",
        fontWeight: 500,
        letterSpacing: "0.5px",
      }}
    >
      {message}
    </p>
  </div>
);

const ErrorState = ({ error }) => (
  <div style={{ padding: "40px", display: "flex", justifyContent: "center" }}>
    <div
      style={{
        backgroundColor: "#fee2e2",
        color: "#991b1b",
        padding: "16px 24px",
        borderRadius: "12px",
        border: "1px solid #fecaca",
        maxWidth: "500px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span style={{ fontWeight: 600 }}>{error}</span>
    </div>
  </div>
);

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState("Loading Analytics...");
  const [error, setError] = useState("");
  const [isClient, setIsClient] = useState(false);

  // Log when component mounts
  useEffect(() => {
    console.log("🚀 AdminAnalytics component mounted");
    setIsClient(true);
  }, []);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        setError(""); // Clear any previous errors
        console.log("📊 Fetching analytics data...");
        
        const [userRes, productRes] = await Promise.all([
          apiClient.get("/api/admin/users"),
          apiClient.get("/api/admin/products-history"),
        ]);
        
        console.log("✅ Users response:", userRes.data);
        console.log("✅ Products response:", productRes.data);
        
        const usersData = Array.isArray(userRes.data)
          ? userRes.data
          : userRes.data?.users || [];
        
        // Get products from API
        let apiProducts = [];
        if (Array.isArray(productRes.data)) {
          apiProducts = productRes.data;
        } else if (productRes.data?.products) {
          apiProducts = productRes.data.products;
        }
        
        // Also get products from localStorage (comparison histories)
        const comparisonHistories = [];
        try {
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
        } catch (e) {
          console.warn("Error reading localStorage:", e);
        }
        
        // Merge API products with localStorage products
        const productsData = [...apiProducts, ...comparisonHistories];
        
        console.log(`📈 Processing ${usersData.length} users`);
        console.log(`📦 Found ${apiProducts.length} products from API`);
        console.log(`💾 Found ${comparisonHistories.length} products from localStorage`);
        console.log(`📊 Total products: ${productsData.length}`);

        // --- 1. Standard Synchronous Analytics ---
        const gender_distribution = usersData.reduce((acc, user) => {
          const rawGender = user.gender || user.Gender || user.sex || user.Sex;
          const normalized = normalizeGender(rawGender);
          acc[normalized] = (acc[normalized] || 0) + 1;
          return acc;
        }, {});

        const age_groups = {
          "18-25": 0,
          "26-35": 0,
          "36-45": 0,
          "46+": 0,
          Unknown: 0,
        };
        usersData.forEach((u) => {
          const age = calculateAge(u.dob);
          if (age === null) {
            age_groups["Unknown"]++;
            return;
          }
          if (age <= 25) age_groups["18-25"]++;
          else if (age <= 35) age_groups["26-35"]++;
          else if (age <= 45) age_groups["36-45"]++;
          else age_groups["46+"]++;
        });

        const product_sources = groupBy(productsData, "site");

        const today = new Date();
        const uploads_per_day = [];
        for (let i = 6; i >= 0; i--) {
          const day = new Date();
          day.setDate(today.getDate() - i);
          const dayName = day.toLocaleDateString("en-US", { weekday: "short" });
          const count = productsData.filter((p) => {
            const d = p.created_at || p.createdAt;
            return d && new Date(d).toDateString() === day.toDateString();
          }).length;
          uploads_per_day.push({ name: dayName, count });
        }

        // --- 2. ASYNC GEOCODING (The slow part) ---
        // Skip geocoding for now to speed up initial render - can be enabled later
        const user_locations = [];
        
        // Optional: Enable geocoding if needed (commented out for faster loading)
        /*
        setLoadingMsg("Geocoding user locations... (this may take a moment)");

        // Filter users who actually have an address
        const usersWithAddress = usersData.filter(
          (u) => u.address && u.address !== "-" && u.address.length > 2
        );

        // LIMIT to first 10 users to avoid hitting API rate limits and hanging the app forever.
        const usersToGeocode = usersWithAddress.slice(0, 10);

        // We must use a loop with await to avoid firing 10 requests instantly and getting banned
        for (const user of usersToGeocode) {
          try {
            const coords = await geocodeAddress(user.address);
            if (coords) {
              user_locations.push({
                id: user._id || Math.random(),
                name: user.name || user.username || user.email || "User",
                address: user.address,
                lat: coords.lat,
                lng: coords.lng,
              });
            }
          } catch (geoError) {
            console.warn("Geocoding failed for user:", user.address, geoError);
            // Continue with other users even if one fails
          }
        }
        */

        const totalProducts = productsData.length;
        const totalUsers = usersData.length;
        const avgProducts = totalUsers > 0
          ? Math.round((totalProducts / totalUsers) * 10) / 10
          : 0;

        console.log("📊 Summary calculations:", {
          totalProducts,
          totalUsers,
          avgProducts
        });

        const analyticsData = {
          gender_distribution,
          age_groups,
          product_sources,
          user_locations,
          uploads_per_day,
          summary: {
            total_users: totalUsers,
            total_products: totalProducts,
            avg_products: avgProducts,
          },
        };
        
        console.log("✅ Analytics data prepared:", analyticsData);
        console.log("✅ Summary object:", analyticsData.summary);
        console.log("✅ Total Products in summary:", analyticsData.summary.total_products);
        console.log("✅ Average Products in summary:", analyticsData.summary.avg_products);
        setAnalytics(analyticsData);
      } catch (err) {
        console.error("❌ Analytics Error:", err);
        const errorMessage = err.response?.data?.message || err.message || "Failed to load analytics data. Please check your connection and try again.";
        setError(errorMessage);
        setAnalytics(null); // Ensure analytics is null on error
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (loading) return <LoadingState message={loadingMsg} />;
  if (error) return <ErrorState error={error} />;
  if (!analytics) {
    return (
      <ErrorState error="No analytics data available. Please ensure the backend is running and you have the necessary permissions." />
    );
  }

  const {
    uploads_per_day = [],
    gender_distribution = {},
    product_sources = {},
    age_groups = {},
    user_locations = [],
    summary = {
      total_users: 0,
      total_products: 0,
      avg_products: 0,
    },
  } = analytics;

  // Get summary values directly - ensure they are always numbers
  const totalProductsValue = analytics?.summary?.total_products ?? summary?.total_products ?? 0;
  const avgProductsValue = analytics?.summary?.avg_products ?? summary?.avg_products ?? 0;
  const totalUsersValue = analytics?.summary?.total_users ?? summary?.total_users ?? 0;

  // Convert to numbers and ensure they're valid
  const safeSummary = {
    total_users: isNaN(Number(totalUsersValue)) ? 0 : Number(totalUsersValue),
    total_products: isNaN(Number(totalProductsValue)) ? 0 : Number(totalProductsValue),
    avg_products: isNaN(Number(avgProductsValue)) ? 0 : Number(avgProductsValue),
  };
  const toChartData = (obj) =>
    Object.entries(obj)
      .map(([k, v]) => ({ name: k, value: v }))
      .filter((d) => d.value > 0);

  // ... (STYLES remain the same as previous answer)
  const pageStyle = {
    padding: "40px 24px",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
    fontFamily: "'Inter', sans-serif",
    color: "#1e293b",
  };
  const containerStyle = { maxWidth: "1280px", margin: "0 auto" };
  const headerStyle = { marginBottom: "40px" };
  const h2Style = {
    fontSize: "32px",
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: "-0.025em",
    margin: 0,
  };
  const subHeaderStyle = {
    color: "#64748b",
    marginTop: "8px",
    fontSize: "16px",
  };
  const cardStyle = {
    backgroundColor: "#fff",
    borderRadius: "24px",
    padding: "32px",
    boxShadow: CARD_SHADOW,
    border: "1px solid #e2e8f0",
    height: "100%",
    display: "flex",
    flexDirection: "column",
  };
  const cardHeaderStyle = {
    fontSize: "18px",
    fontWeight: "700",
    color: "#334155",
    marginBottom: "24px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  };
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1.0] },
    },
  };

  // Ensure we have valid data before rendering charts
  const hasData = analytics && analytics.summary && (
    analytics.summary.total_users > 0 || 
    analytics.summary.total_products > 0
  );

  return (
    <div style={pageStyle}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={containerStyle}
      >
        {/* HEADER */}
        <motion.div variants={itemVariants} style={headerStyle}>
          <h2 style={h2Style}>Dashboard Overview</h2>
          <p style={subHeaderStyle}>
            Real-time insights into your platform's performance.
          </p>
          {!hasData && (
            <div style={{
              marginTop: "16px",
              padding: "12px 16px",
              backgroundColor: "#fef3c7",
              border: "1px solid #fbbf24",
              borderRadius: "8px",
              color: "#92400e",
              fontSize: "14px"
            }}>
              ⚠️ No data available yet. Analytics will appear once users and products are added to the system.
            </div>
          )}
        </motion.div>

        {/* SUMMARY CARDS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          {/* ... (Summary cards code from previous answer goes here - omitted for brevity but keep them!) ... */}
          {/* RE-INSERT THE 3 SUMMARY CARDS FROM PREVIOUS CODE BLOCK HERE */}
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            style={{
              ...cardStyle,
              padding: "28px",
              borderLeft: "6px solid #6366f1",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <p
                  style={{
                    color: "#64748b",
                    fontSize: "14px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Total Users
                </p>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: "800",
                    color: "#1e293b",
                    marginTop: "4px",
                    lineHeight: 1,
                  }}
                >
                  {String(safeSummary.total_users)}
                </p>
              </div>
              <div
                style={{
                  padding: "12px",
                  backgroundColor: "#e0e7ff",
                  borderRadius: "16px",
                  color: "#6366f1",
                  height: "fit-content",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            style={{
              ...cardStyle,
              padding: "28px",
              borderLeft: "6px solid #10b981",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <p
                  style={{
                    color: "#64748b",
                    fontSize: "14px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Total Products
                </p>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: "800",
                    color: "#1e293b",
                    marginTop: "4px",
                    lineHeight: 1,
                  }}
                >
                  {String(safeSummary.total_products)}
                </p>
              </div>
              <div
                style={{
                  padding: "12px",
                  backgroundColor: "#d1fae5",
                  borderRadius: "16px",
                  color: "#059669",
                  height: "fit-content",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m7.5 4.27 9 5.15" />
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                  <path d="m3.3 7 8.7 5 8.7-5" />
                  <path d="M12 22v-10" />
                </svg>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            whileHover={{ y: -5 }}
            style={{
              ...cardStyle,
              padding: "28px",
              borderLeft: "6px solid #8b5cf6",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <p
                  style={{
                    color: "#64748b",
                    fontSize: "14px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Average Products
                </p>
                <p
                  style={{
                    fontSize: "42px",
                    fontWeight: "800",
                    color: "#1e293b",
                    marginTop: "4px",
                    lineHeight: 1,
                  }}
                >
                  {String(safeSummary.avg_products)}
                </p>
              </div>
              <div
                style={{
                  padding: "12px",
                  backgroundColor: "#ede9fe",
                  borderRadius: "16px",
                  color: "#8b5cf6",
                  height: "fit-content",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                  <polyline points="16 7 22 7 22 13" />
                </svg>
              </div>
            </div>
          </motion.div>
        </div>

        {/* MAIN CHART */}
        <motion.div
          variants={itemVariants}
          style={{ ...cardStyle, marginBottom: "40px", padding: "32px" }}
        >
          <div style={cardHeaderStyle}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Product Upload Velocity (Last 7 Days)
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart
              data={uploads_per_day}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorUploads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 13, fill: "#94a3b8", fontWeight: 500 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 13, fill: "#94a3b8", fontWeight: 500 }}
                dx={-10}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#6366f1",
                  strokeWidth: 1,
                  strokeDasharray: "5 5",
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#6366f1"
                strokeWidth={4}
                fillOpacity={1}
                fill="url(#colorUploads)"
                activeDot={{ r: 8, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* DEMOGRAPHICS ROW */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
            gap: "32px",
            marginBottom: "32px",
          }}
        >
          <motion.div variants={itemVariants} style={cardStyle}>
            <div style={cardHeaderStyle}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ec4899"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
              </svg>
              User Demographics
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={toChartData(gender_distribution)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={4}
                  stroke="none"
                >
                  {toChartData(gender_distribution).map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      style={{
                        filter: "drop-shadow(0px 5px 5px rgba(0,0,0,0.15))",
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div variants={itemVariants} style={cardStyle}>
            <div style={cardHeaderStyle}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Age Group Analysis
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={toChartData(age_groups)}
                margin={{ top: 25, right: 0, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 13, fill: "#94a3b8", fontWeight: 600 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 13, fill: "#94a3b8", fontWeight: 600 }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "#f1f5f9", opacity: 0.5 }}
                />
                <Bar
                  dataKey="value"
                  fill="#f59e0b"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={50}
                >
                  <LabelList
                    dataKey="value"
                    position="top"
                    offset={10}
                    style={{
                      fill: "#d97706",
                      fontSize: "13px",
                      fontWeight: 800,
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* MAP ROW */}
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr", gap: "32px" }}
        >
          {/* MAP COMPONENT */}
          <motion.div
            variants={itemVariants}
            style={{
              ...cardStyle,
              padding: "0",
              overflow: "hidden",
              minHeight: "500px",
            }}
          >
            <div style={{ ...cardHeaderStyle, padding: "32px 32px 0 32px" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                <line x1="8" y1="2" x2="8" y2="18" />
                <line x1="16" y1="6" x2="16" y2="22" />
              </svg>
              User Geography{" "}
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 400,
                  color: "#9ca3af",
                  marginLeft: "10px",
                }}
              >
                (Showing first {user_locations.length} valid locations)
              </span>
            </div>
            <div style={{ height: "100%", width: "100%", minHeight: "450px" }}>
              {/* Default center set to India (approx) since you mentioned Godishala */}
              {isClient ? (
                <MapContainer
                  center={[20.5937, 78.9629]}
                  zoom={5}
                  scrollWheelZoom={false}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {user_locations.map((loc) => (
                    <Marker key={loc.id} position={[loc.lat, loc.lng]}>
                      <Popup>
                        <strong>{loc.name}</strong>
                        <br />
                        {loc.address}
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              ) : (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "#64748b",
                  fontSize: "14px"
                }}>
                  Loading map...
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminAnalytics;
