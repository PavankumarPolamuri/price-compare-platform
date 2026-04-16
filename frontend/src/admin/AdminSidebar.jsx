/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import {
  FaUsers,
  FaChartBar,
  FaHome,
  FaBars,
  FaHistory,
  FaTachometerAlt, // New icon for Dashboard
  FaCog,
  FaUserShield,
  FaEye,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const AdminSidebar = ({ setActivePage, activePage }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [visitorCount, setVisitorCount] = useState(0);
  const navigate = useNavigate(); // Initialize hook

  const items = [
    // Changed Dashboard icon to distinguish it from the new Home button
    { name: "Dashboard", key: "dashboard", icon: <FaTachometerAlt /> },
    { name: "Users Management", key: "users", icon: <FaUsers /> },
    { name: "Analytics", key: "analytics", icon: <FaChartBar /> },
    { name: "History", key: "history", icon: <FaHistory /> },
    { name: "Admin Management", key: "admin-management", icon: <FaUserShield /> },
    { name: "Settings", key: "settings", icon: <FaCog /> },
  ];

  // Live visitors count tracking
  useEffect(() => {
    // Get or create a persistent session ID for this browser tab
    let sessionId = sessionStorage.getItem("visitorSessionId");
    if (!sessionId) {
      sessionId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem("visitorSessionId", sessionId);
    }

    const updateVisitorCount = () => {
      const visitors = JSON.parse(localStorage.getItem("liveVisitors") || "[]");
      const now = Date.now();
      
      // Remove old visitors (older than 5 minutes)
      const activeVisitors = visitors.filter(v => now - v.timestamp < 300000);
      
      // Update or add current visitor
      const visitorIndex = activeVisitors.findIndex(v => v.sessionId === sessionId);
      if (visitorIndex >= 0) {
        // Update existing visitor timestamp
        activeVisitors[visitorIndex].timestamp = now;
      } else {
        // Add new visitor
        activeVisitors.push({ sessionId, timestamp: now });
      }
      
      localStorage.setItem("liveVisitors", JSON.stringify(activeVisitors));
      setVisitorCount(activeVisitors.length);
    };

    // Update on mount
    updateVisitorCount();

    // Update every 10 seconds
    const interval = setInterval(updateVisitorCount, 10000);

    // Cleanup: remove this visitor when component unmounts
    return () => {
      clearInterval(interval);
      const visitors = JSON.parse(localStorage.getItem("liveVisitors") || "[]");
      const filtered = visitors.filter(v => v.sessionId !== sessionId);
      localStorage.setItem("liveVisitors", JSON.stringify(filtered));
    };
  }, []);

  const springTransition = { type: "spring", stiffness: 400, damping: 25 };
  const tooltipTransition = {
    type: "spring",
    stiffness: 300,
    damping: 20,
    delay: 0.1,
  };

  const styles = {
    sidebar: {
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      height: "100vh",
      background: "rgb(208, 175, 126)",
      color: "#1f2937",
      boxShadow: "5px 0 20px -5px rgba(145, 111, 87, 0.05)",
      transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      overflow: "hidden",
    },
    topSection: {
      borderBottom: "1px solidrgb(150, 117, 68)",
      padding: "1.25rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    },
    // logo: {
    //   fontSize: "1.5rem",
    //   fontWeight: "bold",
    //   background: "linear-gradient(to right, #3b82f6, #1d4ed8)",
    //   WebkitBackgroundClip: "text",
    //   WebkitTextFillColor: "transparent",
    //   textShadow: "0 0 5px rgba(59,130,246,0.1)",
    // },
    toggleBtn: {
      color: "#6b7280",
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: "0.25rem",
      borderRadius: "0.375rem",
    },
    menuList: {
      flexGrow: 1,
      marginTop: "1rem",
      padding: "0 0.75rem",
      listStyle: "none",
    },
    menuItem: (isActive, isHovered) => ({
      display: "flex",
      alignItems: "center",
      gap: "0.85rem",
      padding: "0.85rem 0.75rem",
      borderRadius: "0.5rem",
      cursor: "pointer",
      position: "relative",
      transition: "color 0.2s ease",
      color: isActive ? "#2563eb" : isHovered ? "#1e293b" : "#4b5563",
      fontWeight: isActive ? 600 : 500,
    }),
    activeBg: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "#f0f6ff",
      borderRadius: "0.5rem",
      zIndex: -1,
    },
    menuIcon: {
      fontSize: "1.125rem",
      zIndex: 1,
      position: "relative",
    },
    menuText: {
      fontWeight: "inherit",
      whiteSpace: "nowrap",
      zIndex: 1,
      position: "relative",
    },
    tooltip: {
      position: "absolute",
      left: "4.75rem",
      background: "#1f2937",
      color: "#ffffff",
      fontSize: "0.875rem",
      padding: "0.5rem 0.75rem",
      borderRadius: "0.375rem",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      pointerEvents: "none",
      whiteSpace: "nowrap",
      zIndex: 10,
    },
    bottomContainer: {
      // Renamed from logoutContainer
      padding: "1.25rem",
      borderTop: "1px solid #f3f4f6",
      display: "flex",
      flexDirection: "column",
      gap: "0.75rem",
    },
    homeBtn: {
      // Renamed and restyled
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.75rem",
      padding: "0.75rem",
      background: "#f3f4f6", // Neutral gray background
      border: "none",
      borderRadius: "0.5rem",
      color: "#374151", // Neutral dark text
      fontWeight: 600,
      cursor: "pointer",
    },
    visitorCount: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.5rem",
      padding: "0.75rem",
      background: "rgba(37, 99, 235, 0.1)",
      borderRadius: "0.5rem",
      color: "#2563eb",
      fontSize: "0.875rem",
      fontWeight: 600,
      border: "1px solid rgba(37, 99, 235, 0.2)",
    },
    visitorIcon: {
      fontSize: "1rem",
      animation: "pulse 2s infinite",
    },
  };

  return (
    <motion.div
      animate={{ width: isCollapsed ? "5rem" : "16rem" }}
      style={styles.sidebar}
    >
      <div>
        {/* Top Section */}
        <div style={styles.topSection}>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                style={styles.logo}
              >
                Compario
              </motion.h2>
            )}
          </AnimatePresence>
          <motion.button
            style={styles.toggleBtn}
            onClick={() => setIsCollapsed(!isCollapsed)}
            whileHover={{ scale: 1.1, color: "#1f2937", background: "#f9fafb" }}
            whileTap={{ scale: 0.9 }}
            transition={springTransition}
          >
            <FaBars size={20} />
          </motion.button>
        </div>

        {/* Menu Items */}
        <ul style={styles.menuList}>
          {items.map((item) => (
            <motion.li
              key={item.key}
              style={styles.menuItem(
                activePage === item.key,
                hoveredItem === item.key
              )}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActivePage(item.key);
              }}
              onHoverStart={() => setHoveredItem(item.key)}
              onHoverEnd={() => setHoveredItem(null)}
              whileTap={{ scale: 0.97, transition: springTransition }}
              layout
            >
              {activePage === item.key && (
                <motion.div
                  style={styles.activeBg}
                  layoutId="activeItemBackground"
                  transition={springTransition}
                />
              )}

              <span style={styles.menuIcon}>{item.icon}</span>

              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    style={styles.menuText}
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {isCollapsed && hoveredItem === item.key && (
                  <motion.span
                    initial={{ opacity: 0, x: -10, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.9 }}
                    transition={tooltipTransition}
                    style={styles.tooltip}
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Home Button and Live Visitors Count */}
      <div style={styles.bottomContainer}>
        <motion.button
          style={styles.homeBtn}
          onClick={() => navigate("/home")} // Navigate to /home
          whileHover={{
            background: "#e5e7eb", // Slightly darker gray on hover
            scale: 1.02,
            transition: springTransition,
          }}
          whileTap={{ scale: 0.98, transition: springTransition }}
        >
          <FaHome style={{ fontSize: "1.125rem" }} />
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Home
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Live Visitors Count */}
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
              style={styles.visitorCount}
            >
              <FaEye style={styles.visitorIcon} />
              <span>
                {visitorCount} {visitorCount === 1 ? "Visitor" : "Visitors"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AdminSidebar;
