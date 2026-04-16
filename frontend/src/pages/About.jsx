import React, { useState, useEffect } from "react";
import Navbar1 from "../components/Navbar1";
import Footer from "../components/Footer";
import "./About.css";

const About = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if admin is logged in - use same check as Navbar1
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    const storedUser = localStorage.getItem("user");
    
    setIsAdmin(adminAuth === "true");
    setIsLoggedIn(!!storedUser);

    // Scroll to top when component mounts
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, []);

  // Determine navigation items based on admin status and login status
  const navItems = isAdmin
    ? [
        // Removed "About Us" and "Contact" for admin dashboard
        { label: "Admin Dashboard", path: "/admin/dashboard" },
        { label: "Home", path: "/home" },
      ]
    : isLoggedIn
    ? [
        { label: "About Us", path: "/about" },
        { label: "Profile", path: "/profile" },
        { label: "Home", path: "/home" },
        { label: "Contact", path: "/home#contact" },
      ]
    : [
        { label: "About Us", path: "/about" },
        { label: "Home", path: "/home" },
        { label: "Contact", path: "/home#contact" },
      ];

  return (
    <div className="about-page">
      <Navbar1 navItemsOverride={navItems} />

      <section className="about-hero">
        <h1>About Compario</h1>
        <p>Your Smart Shopping Companion</p>
      </section>

      <section className="mission-section">
        <h2>Our Mission</h2>
        <p>
          At Compario, we're revolutionizing the way people shop online. Our
          platform empowers consumers to make informed decisions by providing
          real-time price comparisons across major e-commerce platforms using
          advanced AI technology.
        </p>
      </section>

      <section className="values-grid">
        <div className="value-card">
          <img src="/assets/images/transperancy.png" alt="Innovation" />
          <div className="value-content">
            <div className="value-icon">⚡</div>
            <h3>Smart Technology</h3>
            <p>
              Our AI-powered image recognition system instantly identifies
              products and fetches real-time prices from multiple retailers,
              saving you time and effort in price comparison.
            </p>
          </div>
        </div>

        <div className="value-card">
          <img src="/assets/images/Dataanalysis.png" alt="Trust" />
          <div className="value-content">
            <div className="value-icon">🛡️</div>
            <h3>Reliable Data</h3>
            <p>
              We partner with trusted e-commerce platforms like Amazon,
              Flipkart, and Snapdeal to ensure you get accurate, up-to-date
              pricing information and authentic product listings.
            </p>
          </div>
        </div>

        <div className="value-card">
          <img src="/assets/images/smartsavings.png" alt="Community" />
          <div className="value-content">
            <div className="value-icon">�</div>
            <h3>Smart Savings</h3>
            <p>
              Our platform helps you find the best deals across multiple
              platforms, ensuring you never overpay for your purchases. Compare
              prices, features, and reviews all in one place.
            </p>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2>Key Features</h2>
        <div className="features-grid">
          <div className="feature">
            <div className="feature-icon">📸</div>
            <h4>Image Recognition</h4>
            <p>Simply upload a product image and let our AI do the work</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🔄</div>
            <h4>Real-time Comparison</h4>
            <p>Get instant price comparisons from multiple retailers</p>
          </div>
          <div className="feature">
            <div className="feature-icon">📊</div>
            <h4>Price History</h4>
            <p>Track price changes and find the best time to buy</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🔔</div>
            <h4>Price Alerts</h4>
            <p>Get notified when prices drop on your favorite items</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
