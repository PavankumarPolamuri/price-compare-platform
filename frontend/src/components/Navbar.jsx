import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const navIcons = [
  { src: "/assets/icons/search.svg", alt: "search" },
  { src: "/assets/icons/black-heart.svg", alt: "wishlist" },
  { src: "/assets/icons/user.svg", alt: "user" }, // this will navigate to login
];

const Navbar = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100); // slide down after mount
  }, []);

  const navStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 50px",
    background: "#fff",
    color: "#000",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    borderBottomLeftRadius: "12px",
    borderBottomRightRadius: "12px",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    fontFamily: "'Outfit', sans-serif",
    transition: "transform 0.5s ease, opacity 0.5s ease",
    transform: visible ? "translateY(0)" : "translateY(-100px)",
    opacity: visible ? 1 : 0,
  };

  const logoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "26px",
    fontWeight: "bold",
    cursor: "pointer",
  };

  const comparioStyle = { color: "#0077b6" };
  const taglineStyle = { color: "#ff69b4", fontSize: "16px", fontWeight: "500", marginLeft: "8px" };

  const iconsContainer = { display: "flex", alignItems: "center", gap: "20px" };
  const iconStyle = { width: "28px", height: "28px", cursor: "pointer", transition: "transform 0.2s ease, filter 0.2s ease" };

  const handleMouseEnter = (e) => {
    e.target.style.transform = "scale(1.2)";
    e.target.style.filter = "brightness(1.2)";
  };

  const handleMouseLeave = (e) => {
    e.target.style.transform = "scale(1)";
    e.target.style.filter = "brightness(1)";
  };

  return (
    <header style={{ width: "100%" }}>
      <nav style={navStyle}>
        {/* Logo */}
        <div style={logoStyle}>
          <img src="/logo.png" alt="logo" style={{ width: "40px", height: "30px" }} />
          <span style={comparioStyle}>COMPARIO</span>
          <span style={taglineStyle}>-Smart Shopping</span>
        </div>

        {/* Icons */}
        <div style={iconsContainer}>
          {/* Search & Wishlist */}
          {navIcons.slice(0, 2).map((icon) => (
            <img
              key={icon.alt}
              src={icon.src}
              alt={icon.alt}
              style={iconStyle}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            />
          ))}

          {/* User Icon -> Navigate to Authentication */}
          <Link to="/auth">
            <img
              src={navIcons[2].src}
              alt={navIcons[2].alt}
              style={iconStyle}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            />
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
