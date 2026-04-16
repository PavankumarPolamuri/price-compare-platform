// src/admin/ProtectedRoute.jsx
import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const adminToken = localStorage.getItem("adminToken");
  const userToken = localStorage.getItem("token");
  const isAdminAuthenticated = localStorage.getItem("isAdminAuthenticated");
  const location = useLocation();

  useEffect(() => {
    console.log("🔐 ProtectedRoute check:", {
      hasAdminToken: !!adminToken,
      hasUserToken: !!userToken,
      isAdminAuthenticated: isAdminAuthenticated,
      currentPath: location.pathname
    });
  }, [adminToken, userToken, isAdminAuthenticated, location.pathname]);

  // If regular user is logged in (has user token but no admin token), block access
  if (userToken && !adminToken) {
    console.log("❌ Regular user detected, blocking admin access");
    return <Navigate to="/home" replace state={{ from: location }} />;
  }

  // If no admin token, redirect to admin login
  if (!adminToken || isAdminAuthenticated !== "true") {
    console.log("❌ No admin token found, redirecting to /admin/login");
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  console.log("✅ Admin token found, rendering protected content");
  return children;
};

export default ProtectedRoute;
