import React from 'react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaTelegramPlane } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import './Footer.css';

const Footer = () => {
  return (
    <footer>
      <div className="footer-container">
        {/* Left: Logo & Desc */}
        <div className="footer-logo-section">
          <div className="footer-logo">
            <span className="footer-logo-letter">C</span>
            <span className="footer-logo-text">ompario</span>
          </div>
          <div className="footer-description">
            Compario helps you find<br />
            the best deals online quickly,<br />
            compare prices, and save money
          </div>
        </div>

        {/* Center Left: Quick Links */}
        <div className="footer-links-section">
          <div className="footer-links-title">Quick Links</div>
          <div className="footer-link">Login</div>
          <div className="footer-link">Signup</div>
          <div className="footer-link">Trending</div>
          <div className="footer-link">Guide</div>
          <div className="footer-link">Testimonials</div>
        </div>

        {/* Center Right: Company Links */}
        <div className="footer-links-section">
          <div className="footer-links-title">Company</div>
          <div className="footer-link">About</div>
          <div className="footer-link">Careers</div>
          <div className="footer-link">Blog</div>
          <div className="footer-link">Press</div>
          <div className="footer-link">Help Centre</div>
        </div>

        {/* Right: Social Buttons */}
        <div className="footer-social-section">
          <a href="#" className="social-button">
            <AiFillInstagram size={24} color="#E1306C" />
            Follow us on Instagram
          </a>
          <a href="#" className="social-button">
            <FaTelegramPlane size={24} color="#0088cc" />
            Follow us on Telegram
          </a>
          <a href="#" className="social-button">
            <FcGoogle size={24} />
            Follow us on Google
          </a>
        </div>
      </div>

      {/* Thanking quote */}
      <div className="footer-quote">
        "Thank you for choosing Compario! Find your best deal every time."
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="footer-copyright">© 2025 Compario</div>
        <div className="footer-legal">
          <span className="footer-legal-link">Terms of Use</span>
          <span className="footer-legal-link">Privacy Policy</span>
        </div>
      </div>

      
    </footer>
  );
};

export default Footer;
