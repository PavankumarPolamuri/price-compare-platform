import React, { useState, useEffect, Component } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHome from "./AdminHome.jsx";
import AdminUsers from "./AdminUsers";
import AdminAnalytics from "./AdminAnalytics.jsx";
import AdminHeader from "./AdminHeader"; // modern header
import "./Admin.css";
import AdminHistory from "./AdminHistory";
import AdminSettings from "./AdminSettings";
import AdminManagement from "./AdminManagement";

// Error Boundary Component
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("AdminDashboard Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            backgroundColor: "#fee2e2",
            borderRadius: "12px",
            margin: "20px",
          }}
        >
          <h2 style={{ color: "#991b1b", marginBottom: "16px" }}>
            Something went wrong
          </h2>
          <p style={{ color: "#7f1d1d", marginBottom: "20px" }}>
            {this.state.error?.message ||
              "An error occurred while loading this page."}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            style={{
              padding: "10px 20px",
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");

  // Log page changes for debugging
  useEffect(() => {
    console.log("📊 AdminDashboard - Active page:", activePage);
  }, [activePage]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("isAdminAuthenticated");
    window.location.href = "/"; // Redirect to landing/login
  };

  const renderPage = () => {
    try {
      console.log("🔄 Rendering page:", activePage);
      switch (activePage) {
        case "dashboard":
          return <AdminHome />;
        case "users":
          return <AdminUsers />;
        case "analytics":
          console.log("✅ Rendering AdminAnalytics component");
          return (
            <ErrorBoundary>
              <AdminAnalytics />
            </ErrorBoundary>
          );
        case "history":
          return <AdminHistory />;
        case "admin-management":
          return <AdminManagement />;
        case "settings":
          return <AdminSettings />;
        default:
          console.warn("⚠️ Unknown page, defaulting to dashboard");
          return <AdminHome />;
      }
    } catch (error) {
      console.error("❌ Error rendering page:", error);
      return (
        <div style={{ padding: "40px", textAlign: "center" }}>
          <h2>Error loading page</h2>
          <p>{error.message}</p>
        </div>
      );
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-sidebar">
        <AdminSidebar
          setActivePage={setActivePage}
          activePage={activePage}
          handleLogout={handleLogout}
        />
      </div>

      <div className="admin-main">
        <AdminHeader handleLogout={handleLogout} />
        <main className="admin-content">{renderPage()}</main>
      </div>
    </div>
  );
};

export default AdminDashboard;
