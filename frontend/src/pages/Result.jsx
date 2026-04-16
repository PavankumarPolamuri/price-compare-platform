/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaStar,
  FaTruck,
  FaAward,
  FaArrowLeft,
  FaHome,
  FaShoppingCart,
} from "react-icons/fa";
import { Crown } from "lucide-react";
import { uploadProduct } from "../services/productUploadService";
import { toast, ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Result.css";

// ---------- Star Rating Component ----------
const StarRating = ({ rating }) => {
  if (!rating || rating === "N/A" || rating === "NA" || rating === "-") {
    return (
      <div className="star-rating-container">
        <span className="no-rating-text">No ratings yet</span>
      </div>
    );
  }
  const value = parseFloat(rating);
  if (isNaN(value) || value <= 0)
    return (
      <div className="star-rating-container">
        <span className="no-rating-text">No ratings yet</span>
      </div>
    );

  const stars = [];
  for (let i = 1; i <= 5; i++) {
    const isHalf = value >= i - 0.5 && value < i;
    stars.push(
      <FaStar
        key={i}
        color={
          i <= Math.floor(value) ? "#FFC107" : isHalf ? "#FFD54F" : "#E0E0E0"
        }
      />
    );
  }
  return <div className="star-rating-container">{stars}</div>;
};

// ---------- Price Helper ----------
const getPriceDetails = (priceData) => {
  const currentPrice = parseFloat(
    priceData?.lowest_price || priceData?.price || 0
  );
  const discountStr = priceData?.discount || "0%";
  const discountPercentage =
    parseFloat(discountStr.replace(/[^0-9.]/g, "")) / 100;
  let originalPrice = currentPrice;
  if (discountPercentage > 0 && discountPercentage < 1)
    originalPrice = currentPrice / (1 - discountPercentage);

  return {
    current: currentPrice.toLocaleString("en-IN"),
    original: originalPrice.toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    }),
    discount: discountStr,
    currentFloat: currentPrice,
  };
};

// ---------- Prepare for Upload ----------
const prepareProductsForUpload = (products) => {
  return products.map((p) => ({
    name: p.title || "Unknown",
    description: p.description || "High-quality product",
    category: p.category || "General",
    price: Number(p.price) || 0,
    original_price: Number(p.original_price) || 0,
    discount: p.discount || "0%",
    rating: Number(p.rating) || 0,
    num_rating: Number(p.num_ratings) || 0,
    delivery: Number(p.delivery) || 0,
    offers: p.offers || "",
    site: p.site || "",
    url: p.url || "",
    image: p.image || "",
  }));
};

// ---------- Main Component ----------
const Result = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { predictedProduct, lowestPriceData, selectedImage } = state || {};
  const [isSaving, setIsSaving] = useState(false);

  // Define data variables safely
  const bestDealPrice = state ? getPriceDetails(lowestPriceData) : null;
  const otherDeals =
    state?.lowestPriceData?.all_prices
      ?.filter(
        (item) =>
          item.site?.toLowerCase() !== lowestPriceData.site?.toLowerCase()
      )
      .sort((a, b) => (a.price || 0) - (b.price || 0)) || [];

  // Enrich Best Deal with details from all_prices (match by product_url, then site)
  const matchFromAll = () => {
    const all = Array.isArray(lowestPriceData?.all_prices)
      ? lowestPriceData.all_prices
      : [];
    const norm = (s) => (s || "").toLowerCase().trim();
    const byUrl = all.find(
      (i) => norm(i.url) === norm(lowestPriceData?.product_url)
    );
    if (byUrl) return byUrl;
    const bySite = all.find(
      (i) => norm(i.site) === norm(lowestPriceData?.site)
    );
    return bySite || {};
  };
  const bestEnriched = state ? { ...matchFromAll(), ...lowestPriceData } : {};
  if (!bestEnriched.delivery && bestEnriched.delivery_date)
    bestEnriched.delivery = bestEnriched.delivery_date;
  const allProducts = state ? [bestEnriched, ...otherDeals] : [];

  // ---------- Auto Save on Load ----------
  useEffect(() => {
    const autoSave = async () => {
      if (!state) return; // skip saving if no data
      setIsSaving(true);
      try {
        const sanitizedProducts = prepareProductsForUpload(allProducts);
        await uploadProduct(sanitizedProducts);
        toast.success("✅ Products auto-saved successfully!");
      } catch (err) {
        toast.error(`❌ Auto-save failed: ${err.message || "Unknown error"}`);
      } finally {
        setIsSaving(false);
      }
    };

    autoSave();
  }, [state]); // safe dependency

  // If no data, show fallback
  if (!state) {
    return (
      <div className="no-data-container">
        <h2>No Result Data Found</h2>
        <p>Please go back and upload your image again.</p>
        <button
          className="primary-btn"
          onClick={() => navigate("/upload-product")}
        >
          Upload Again
        </button>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  return (
    <motion.div
      className="result-page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <ToastContainer transition={Slide} />

      {/* Navigation */}
      <div className="navigation-buttons">
        <button
          className="secondary-btn"
          onClick={() => navigate("/upload-product")}
        >
          <FaArrowLeft /> Back
        </button>
        <button className="secondary-btn" onClick={() => navigate("/home")}>
          <FaHome /> Home
        </button>
      </div>

      {/* --- Product Cards Format --- */}
      <motion.div
        className="products-cards-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {allProducts.map((deal, index) => {
          const isBestDeal = index === 0;
          const priceDetails = getPriceDetails(deal);
          const ratingValue =
            typeof deal.rating === "number" && !Number.isNaN(deal.rating)
              ? deal.rating
              : null;

          // Format delivery date
          const formatDeliveryDate = (delivery) => {
            if (!delivery || delivery === "Check on site")
              return "Check on site";
            return `Delivery by ${delivery}`;
          };

          return (
            <motion.div
              className={`product-card ${isBestDeal ? "best-deal-card" : ""}`}
              key={deal.site + index}
              variants={itemVariants}
            >
              {/* BEST DEAL Badge */}
              {isBestDeal && (
                <div className="best-deal-badge-card">
                  <Crown size={14} />
                  <span>BEST DEAL</span>
                </div>
              )}

              {/* Platform Logo and Name */}
              <div className="platform-info">
                <img
                  src={`/assets/logos/${deal.site
                    ?.toLowerCase()
                    .replace(/\s/g, "")}.png`}
                  alt={deal.site}
                  className="platform-logo"
                  onError={(e) => (e.target.style.display = "none")}
                />
                <span className="platform-name">{deal.site}</span>
              </div>

              {/* Product Image */}
              <div className="product-image">
                <img
                  src={
                    deal.image ||
                    selectedImage ||
                    "/assets/images/default-product.png"
                  }
                  alt={deal.title || predictedProduct}
                  onError={(e) =>
                    (e.target.src = "/assets/images/default-product.png")
                  }
                />
              </div>

              {/* Product Title */}
              <div className="product-title-card">
                <h3 className="product-title-text">
                  {deal.title || predictedProduct}
                </h3>
              </div>

              {/* Pricing Section */}
              <div className="pricing-section">
                <div className="current-price-large">
                  ₹{priceDetails.current}
                </div>
                {priceDetails.discount !== "0%" && (
                  <div className="price-details">
                    <span className="original-price-strikethrough">
                      ₹{priceDetails.original}
                    </span>
                    <span className="discount-percentage">
                      ({priceDetails.discount} off)
                    </span>
                  </div>
                )}
              </div>

              {/* Rating Section */}
              <div className="rating-section-card">
                <StarRating rating={deal.rating} />
                {ratingValue && (
                  <span className="rating-value">{ratingValue}</span>
                )}
              </div>

              {/* Delivery Information */}
              <div className="delivery-section">
                <span className="delivery-text">
                  {formatDeliveryDate(deal.delivery)}
                </span>
              </div>

              {/* Shop Now Button */}
              <div className="action-section">
                <button
                  className="shop-now-btn"
                  onClick={() => {
                    const url = isBestDeal
                      ? lowestPriceData?.product_url
                      : deal?.url;
                    if (url) window.open(url, "_blank");
                    else toast.info("No link available for this store.");
                  }}
                >
                  <FaShoppingCart size={16} />
                  <span>Shop Now</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

export default Result;
