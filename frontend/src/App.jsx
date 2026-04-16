// src/App.jsx
import React, { useEffect, Component } from "react";
import { Routes, Route } from "react-router-dom"; // <- no BrowserRouter here
import LandingPage from "./pages/LandingPage";
import Authentication from "./pages/Authentication";
import HomePage from "./pages/HomePage";
import About from "./pages/About";
import UploadProduct from "./pages/UploadProduct";
import Comparison from "./pages/Comparison";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProfilePage from "./pages/ProfilePage";
import Result from "./pages/Result";
import TrendingDeals from "./pages/TrendingDeals";
import AdminDashboard from "./admin/AdminDashboard";
import AdminLogin from "./admin/AdminLogin";
import ProtectedRoute from "./admin/ProtectedRoute";
import AdminProfile from "./admin/AdminProfile";

// Error Boundary for Landing Page
class LandingPageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("❌ LandingPage Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          fontFamily: "Arial, sans-serif",
          backgroundColor: "#f8fafc"
        }}>
          <h1 style={{ color: "#1e293b", marginBottom: "16px" }}>Welcome to Compario</h1>
          <p style={{ color: "#64748b", marginBottom: "24px", textAlign: "center" }}>
            There was an error loading the page. Please refresh or contact support.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: "12px 24px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px"
            }}
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const App = () => {
  // Debug logging
  useEffect(() => {
    console.log("🚀 App component mounted");
    console.log("📍 Current path:", window.location.pathname);
    console.log("🌐 Window location:", window.location.href);
  }, []);

  return (
    <>
      <div>
        <ToastContainer position="top-right" autoClose={3000} theme="colored" />

        <Routes>
        {/* User side */}
        <Route 
          path="/" 
          element={
            <LandingPageErrorBoundary>
              <LandingPage />
            </LandingPageErrorBoundary>
          } 
        />
        <Route path="/auth" element={<Authentication />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/about" element={<About />} />
        <Route path="/upload-product" element={<UploadProduct />} />
        <Route path="/comparison" element={<Comparison />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/result" element={<Result />} />
        <Route path="/trending-deals" element={<TrendingDeals />} />

        {/* Admin side */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/signin" element={<AdminLogin />} /> {/* Alias for compatibility */}
        <Route path="/admin/profile" element={<AdminProfile />} />
        <Route
          path="/admin/dashboard/*"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        </Routes>
      </div>
    </>
  );
};

export default App;
