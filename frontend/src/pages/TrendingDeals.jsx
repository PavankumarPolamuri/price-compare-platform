import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './TrendingDeals.css';
import Navbar1 from '../components/Navbar1';

const TrendingDeals = () => {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    setIsAdmin(adminAuth === "true");
  }, []);
  // Sample trending deals data
  const trendingDeals = [
    {
      id: 1,
      name: "Apple Watch Series 9",
      originalPrice: "₹45,999",
      discountedPrice: "₹42,999",
      discount: "7% OFF",
      img: "https://www.apple.com/newsroom/images/2023/09/apple-introduces-the-advanced-new-apple-watch-series-9/article/Apple-Watch-S9-Compass-app-Elevation-view-230912_inline.jpg.large.jpg",
      site: "Apple Store",
      rating: 4.8,
      reviews: 1250,
    },
    {
      id: 2,
      name: "Samsung Galaxy Laptop",
      originalPrice: "₹89,999",
      discountedPrice: "₹84,999",
      discount: "6% OFF",
      img: "https://images.samsung.com/is/image/samsung/assets/us/galaxybooks/01182025/GB-PCD-Discover-FT12-FeatureColumnCarousel-GB5Pro360-M-V3.jpg?$720_N_JPG$",
      site: "Samsung",
      rating: 4.6,
      reviews: 890,
    },
    {
      id: 3,
      name: "Sony WH-1000XM5 Headphones",
      originalPrice: "₹29,990",
      discountedPrice: "₹27,990",
      discount: "7% OFF",
      img: "https://m.media-amazon.com/images/I/71o8Q5XJS5L._SL1500_.jpg",
      site: "Sony India",
      rating: 4.9,
      reviews: 2100,
    },
    {
      id: 4,
      name: "Philips Air Fryer",
      originalPrice: "₹10,499",
      discountedPrice: "₹9,499",
      discount: "10% OFF",
      img: "https://images.philips.com/is/image/philipsconsumer/vrs_4910f4536ad59959cc51746ff9a3e115ea4d9bdd?$pnglarge$&wid=1250",
      site: "Philips",
      rating: 4.5,
      reviews: 650,
    },
    {
      id: 5,
      name: "Ergonomic Chair",
      originalPrice: "₹8,299",
      discountedPrice: "₹7,299",
      discount: "12% OFF",
      img: "https://newtralchair.com/cdn/shop/files/2d_-1_2454075d-b257-4c0d-8e4f-780f64f12297.jpg?v=1730702081",
      site: "Amazon India",
      rating: 4.7,
      reviews: 980,
    },
    {
      id: 6,
      name: "Wireless Mouse",
      originalPrice: "₹2,499",
      discountedPrice: "₹1,999",
      discount: "20% OFF",
      img: "https://m.media-amazon.com/images/I/61SUj2aKoEL._SL1500_.jpg",
      site: "Amazon India",
      rating: 4.4,
      reviews: 320,
    },
  ];

  return (
    <div className="trending-deals-page">
      <Navbar1
        navItemsOverride={[
          ...(!isAdmin ? [{ label: "About Us", path: "/about" }] : []), // Remove "About Us" for admin
          { label: "Home", path: "/home" },
          { label: "Trending Deals", path: "/trending-deals" },
          ...(!isAdmin ? [{ label: "Contact", path: "/home#contact" }] : []), // Remove "Contact" for admin
          ...(isAdmin ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }] : []),
        ]}
      />
      
      <div className="trending-deals-container">
        <motion.div
          className="trending-deals-header"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="trending-deals-title">🔥 Trending Deals</h1>
          <p className="trending-deals-subtitle">
            Discover the hottest deals and best prices on trending products
          </p>
        </motion.div>

        <div className="trending-deals-grid">
          {trendingDeals.map((deal, index) => (
            <motion.div
              key={deal.id}
              className="deal-card"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
            >
              <div className="deal-badge">{deal.discount}</div>
              <div className="deal-image-container">
                <img
                  src={deal.img}
                  alt={deal.name}
                  className="deal-image"
                  onError={(e) => {
                    e.target.src = '/assets/default-avatar.png';
                  }}
                />
              </div>
              <div className="deal-content">
                <h3 className="deal-name">{deal.name}</h3>
                <div className="deal-rating">
                  <span className="deal-stars">⭐ {deal.rating}</span>
                  <span className="deal-reviews">({deal.reviews} reviews)</span>
                </div>
                <div className="deal-pricing">
                  <span className="deal-original-price">{deal.originalPrice}</span>
                  <span className="deal-discounted-price">{deal.discountedPrice}</span>
                </div>
                <div className="deal-site">
                  <span className="deal-site-label">Available on:</span>
                  <span className="deal-site-name">{deal.site}</span>
                </div>
                <button className="deal-button">View Deal</button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrendingDeals;
