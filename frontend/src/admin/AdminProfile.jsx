import React from "react";
import { useNavigate } from "react-router-dom";

const AdminProfile = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      padding: "40px",
      fontFamily: "Arial, sans-serif",
      minHeight: "100vh",
      backgroundColor: "#f8fafc"
    }}>
      <h1 style={{ color: "#1e293b", marginBottom: "20px" }}>Admin Profile</h1>
      <p style={{ color: "#64748b" }}>Admin profile page is under construction.</p>
      <button
        onClick={() => navigate("/admin/dashboard")}
        style={{
          padding: "12px 24px",
          marginTop: "20px",
          backgroundColor: "#6366f1",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "16px"
        }}
      >
        Go to Dashboard
      </button>
    </div>
  );
};

export default AdminProfile;

