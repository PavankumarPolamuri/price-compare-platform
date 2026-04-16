/* eslint-disable no-unused-vars */

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom"; // <-- for navigation
import Navbar from "../components/Navbar";
import HeroCarousel from "../components/HerCourasel";
import Testimonials from "../components/Testimonials";
import ScrollAnimationWrapper from "../components/ScrollAnimationWrapper";
import VisitorCounter from "../components/VisitorCounter";
import { FaPlayCircle, FaUserShield } from "react-icons/fa";
import "./LandingPage.css";

// ------------------ Landing Page ------------------
const LandingPage = () => {
  const navigate = useNavigate();
  
  // Debug logging
  useEffect(() => {
    console.log("🏠 LandingPage component mounted");
  }, []);
  const containerStyle = {
    padding: "80px 20px 50px 20px",
    fontFamily: "'Outfit', sans-serif",
    background: "linear-gradient(180deg, #fff7ed 0%, #fffbf7 100%)",
  };

  const heroContainer = {
    display: "flex",
    gap: "40px",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "80px",
  };

  const heroText = { flex: "1", minWidth: "280px" };
  const smallText = {
    fontSize: "16px",
    color: "#7c2d12",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
  };
  const headline = {
    fontSize: "42px",
    fontWeight: "900",
    color: "#7c2d12",
    marginBottom: "20px",
  };
  const highlight = { color: "#f97316" };
  const subText = { fontSize: "16px", marginBottom: "24px", color: "#4b2e20" };

  const carouselStyle = {
    flex: "1",
    minWidth: "280px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };

  return (
    <div style={{ minHeight: "100vh", width: "100%", backgroundColor: "#fff7ed" }}>
      <Navbar />

      {/* Live Visitor Counter */}
      <VisitorCounter />

      <div style={containerStyle}>
        {/* Hero Section */}
        <ScrollAnimationWrapper>
          <div style={heroContainer}>
            <div style={heroText}>
              <p style={smallText}>Your Journey to Smart Deals →</p>
              <h1 style={headline}>
                Unlock the Future with <span style={highlight}>COMPARIO</span>
              </h1>
              <p style={subText}>
                Where technology meets savings — compare smarter, spend wiser,
                and save effortlessly.
              </p>

              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <motion.button
                  whileHover={{
                    scale: 1.08,
                    boxShadow: "0 0 30px rgba(249,115,22,0.28)",
                    background:
                      "linear-gradient(135deg, #f97316 0%, #fb923c 100%)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "14px 36px",
                    fontSize: "17px",
                    fontWeight: "700",
                    color: "#fff",
                    background:
                      "linear-gradient(135deg, #f97316 0%, #fb923c 100%)",
                    border: "none",
                    borderRadius: "50px",
                    cursor: "pointer",
                    outline: "none",
                    boxShadow: "0 8px 28px rgba(249,115,22,0.18)",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    transition: "all 0.3s ease",
                  }}
                  onClick={() => navigate("/auth")}
                >
                  <FaPlayCircle size={22} style={{ color: "#fff" }} />
                  User Signin
                </motion.button>

                <motion.button
                  whileHover={{
                    scale: 1.08,
                    boxShadow: "0 0 30px rgba(124, 45, 18, 0.28)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "14px 36px",
                    fontSize: "17px",
                    fontWeight: "700",
                    color: "#7c2d12",
                    background: "transparent",
                    border: "2px solid #7c2d12",
                    borderRadius: "50px",
                    cursor: "pointer",
                    outline: "none",
                    boxShadow: "0 4px 12px rgba(124, 45, 18, 0.1)",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    transition: "all 0.3s ease",
                  }}
                  onClick={() => navigate("/admin/login")}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#7c2d12";
                    e.currentTarget.style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#7c2d12";
                  }}
                >
                  <FaUserShield size={22} />
                  Admin SignIn
                </motion.button>
              </div>
            </div>

            <div style={carouselStyle}>
              <HeroCarousel />
            </div>
          </div>
        </ScrollAnimationWrapper>

        {/* Testimonials */}
        <ScrollAnimationWrapper delay={200}>
          <Testimonials />
        </ScrollAnimationWrapper>
      </div>
    </div>
  );
};

export default LandingPage;
