/* eslint-disable no-unused-vars */
import React, { useEffect, useState, useRef, Suspense, lazy } from "react";
import { motion, useAnimation } from "framer-motion";
import Navbar1 from "../components/Navbar1";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import GuidanceCard from "../components/GuidanceCard";
import { FaUpload, FaSearchDollar, FaShoppingCart, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import "./HomePage.css";

const HeroCarousel = lazy(() => import("../components/Carousel"));

const HomePage = () => {
  const [scrollY, setScrollY] = useState(0);
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribeSubmitted, setSubscribeSubmitted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const mainRef = useRef(null);
  const controls = useAnimation();
  const navigate = useNavigate();

  // Check if user is logged in and update on navigation
  useEffect(() => {
    const checkLoginStatus = () => {
      const storedUser = localStorage.getItem("user");
      const adminAuth = localStorage.getItem("isAdminAuthenticated");
      setIsLoggedIn(!!storedUser);
      setIsAdmin(adminAuth === "true");
    };
    
    // Check on mount
    checkLoginStatus();
    
    // Listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', checkLoginStatus);
    
    // Also check when component becomes visible (handles same-tab navigation)
    const handleFocus = () => checkLoginStatus();
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('storage', checkLoginStatus);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (mainRef.current) {
            const scrollTop = window.scrollY - mainRef.current.offsetTop;
            const maxScroll = mainRef.current.scrollHeight - window.innerHeight;
            const percentage = Math.max(0, Math.min(scrollTop / maxScroll, 1));
            setScrollY(percentage * 90);
            controls.start({
              y: -percentage * 100,
              opacity: 1 - percentage / 1.1,
              transition: { type: "spring", stiffness: 100, damping: 20 },
            });
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [controls]);

  // Handle hash navigation and scroll to top when component mounts or hash changes
  useEffect(() => {
    const scrollToContact = () => {
      const hash = window.location.hash;
      if (hash === '#contact') {
        setTimeout(() => {
          const element = document.getElementById('contact');
          if (element) {
            const offset = 80; // Account for navbar height
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 300);
      }
    };

    // Check if we need to scroll to top (when navigating to /home without hash)
    const scrollToTop = sessionStorage.getItem('scrollToTop');
    if (scrollToTop === 'true' && !window.location.hash) {
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
        sessionStorage.removeItem('scrollToTop');
      }, 300);
    } else {
      // Otherwise, handle hash navigation
      scrollToContact();
    }

    // Listen for hash changes
    window.addEventListener('hashchange', scrollToContact);
    
    return () => {
      window.removeEventListener('hashchange', scrollToContact);
    };
  }, []);

  // Build nav items - consistent for both admin and user
  const navItems = [
    ...(!isAdmin ? [{ label: "About Us", path: "/about" }] : []), // Remove "About Us" for admin
    ...(isLoggedIn && !isAdmin ? [{ label: "Profile", path: "/profile" }] : []),
    { label: "Home", path: "/home" },
    ...(!isAdmin ? [{ label: "Contact", path: "/home#contact" }] : []), // Remove "Contact" for admin
    ...(isAdmin ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }] : []),
  ];

  return (
    <div className="homepage">
      <Navbar1 navItemsOverride={navItems} />
      <div className="main-section" ref={mainRef}>
        <div className="left-side">
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            COMPARIO
          </motion.h1>
          <motion.p
            className="tagline"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <span>Snap. Compare. Save.</span>
            <br />
            <span>
              AI‑powered price comparison across major retailers{" "}
              <img src="/assets/icons/logo.svg" alt="Compario Logo" />
            </span>
          </motion.p>

          <div className="cta-actions">
            <button
              className="cta-primary"
              onClick={() => navigate("/upload-product")}
            >
              📷 Start Comparing
            </button>
            <button
              className="cta-secondary"
              onClick={() =>
                document
                  .getElementById("howto")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Learn More
            </button>
          </div>
        </div>

        <motion.div
          className="right-side"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="hero-cards">
            <img
              className="hero-card active"
              src="/assets/images/hero-1.svg"
              alt="Product card 1"
            />
            <img
              className="hero-card"
              src="/assets/images/speakerimage.png"
              alt="Product card 2"
            />
            <img
              className="hero-card"
              src="/assets/images/laptop.jpg"
              alt="Product card 3"
            />
          </div>
          <div className="hero-dots">
            <span className="dot" />
            <span className="dot active" />
            <span className="dot" />
            <span className="line" />
            <span className="dot" />
          </div>
        </motion.div>
      </div>

      {/* How to Use Section */}
      <section id="howto" className="how-to-use">
        <motion.h2
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          How to Use COMPARIO
        </motion.h2>
        <div className="guidance-cards-container">
          <GuidanceCard
            step={1}
            title="Upload Your Product"
            description="Select the image of the product you want to compare."
            icon={<FaUpload size={40} />}
          />
          <GuidanceCard
            step={2}
            title="Compare Prices"
            description="Click the button to compare product prices across supported E-Commerce sites."
            icon={<FaSearchDollar size={40} />}
          />
          <GuidanceCard
            step={3}
            title="Get Best Deal"
            description="Find product details with the lowest price and best deal instantly."
            icon={<FaShoppingCart size={40} />}
          />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section">
        <div className="contact-top-section">
          <motion.div
            className="contact-heading-section"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="contact-main-heading">GET IN TOUCH WITH US</h2>
            <div className="contact-gradient-line"></div>
            <p className="contact-description-text">
            Here anytime for support and collaboration.
            </p>
          </motion.div>

          <div className="contact-cards-grid">
            <motion.div
              className="contact-info-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <FaMapMarkerAlt className="contact-card-icon" />
              <h3 className="contact-card-title">Our Location</h3>
              <p className="contact-card-text">
              13-5-439/1/A/3, Rd Number 2, Balaji Nagar, Karwan, Hyderabad, Telangana 500006
              </p>
            </motion.div>

            <motion.div
              className="contact-info-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <FaEnvelope className="contact-card-icon" />
              <h3 className="contact-card-title">Contact Us</h3>
              <div className="contact-emails">
                <p className="contact-card-text">info@compario.com</p>
                <p className="contact-card-text">support@compario.com</p>
                <p className="contact-card-text">support@compario.yahoo.com</p>
                <a href="https://campario.com" className="contact-website-link" target="_blank" rel="noopener noreferrer">
                  https://campario.com
                </a>
              </div>
            </motion.div>

            <motion.div
              className="contact-subscribe-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <h3 className="contact-card-title">Stay Updated</h3>
              <p className="contact-subscribe-text">
                Subscribe to get the latest deals and updates.
              </p>
              {!subscribeSubmitted ? (
                <form
                  className="subscribe-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const currentUser = localStorage.getItem("currentUser") || "guest";
                    const subscribeKey = `subscribers_${currentUser}`;
                    const subscriber = {
                      email: subscribeEmail,
                      timestamp: new Date().toISOString(),
                    };
                    let subscribers = JSON.parse(localStorage.getItem(subscribeKey)) || [];
                    subscribers.unshift(subscriber);
                    if (subscribers.length > 50) subscribers = subscribers.slice(0, 50);
                    localStorage.setItem(subscribeKey, JSON.stringify(subscribers));
                    
                    setSubscribeSubmitted(true);
                    setTimeout(() => {
                      setSubscribeEmail("");
                      setSubscribeSubmitted(false);
                    }, 3000);
                  }}
                >
                  <input
                    type="email"
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    className="subscribe-input"
                  />
                  <button type="submit" className="subscribe-btn">
                    Subscribe
                  </button>
                </form>
              ) : (
                <div className="subscribe-success">
                  <FaEnvelope size={24} color="#10b981" />
                  <span>Subscribed successfully!</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="contact-bottom-section">
          <motion.div
            className="contact-quick-links"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            
          </motion.div>

          <motion.div
            className="contact-footer-bar"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {/* <div className="footer-brand">
              <div className="footer-brand-icon">C</div>
              <span className="footer-brand-text">Compario</span>
            </div>
            <div className="footer-copyright-info">
              <p>© 2025 Compario | All Rights Reserved</p>
              <p className="footer-built-with">Built with ❤️ by Compario Team</p>
            </div>
            <div className="footer-social-icons">
              <a href="#" className="social-icon" aria-label="Facebook">
                <FaFacebook />
              </a>
              <a href="#" className="social-icon" aria-label="Twitter">
                <FaTwitter />
              </a>
              <a href="#" className="social-icon" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="#" className="social-icon" aria-label="LinkedIn">
                <FaLinkedin />
              </a>
            </div> */}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
