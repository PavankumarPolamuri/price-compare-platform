/* eslint-disable no-unused-vars */
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUpload, FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import ReviewModule from "../components/Review";
import "./UploadProduct.css";

const UploadProduct = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [predictedProduct, setPredictedProduct] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [lowestPriceData, setLowestPriceData] = useState(null);
  const [workflowMessage, setWorkflowMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [showWorkflow, setShowWorkflow] = useState(false);
  const [maxUploadSize, setMaxUploadSize] = useState(10); // Default 10 MB

  const uploadRef = useRef(null);
  const navigate = useNavigate();

  // Fetch max upload size from settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/settings/public");
        if (response.data.maxUploadSize) {
          setMaxUploadSize(response.data.maxUploadSize);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        // Use default if fetch fails
      }
    };
    fetchSettings();
  }, []);

  const safeStorage = {
    setItem: (key, value) => {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        if (e.name === "QuotaExceededError") {
          console.warn("Storage limit reached. Clearing old data...");
          localStorage.removeItem(key);
          try {
            localStorage.setItem(key, value);
          } catch {
            console.error("Failed again after clearing. Skipping storage.");
          }
        } else {
          console.error("Storage error:", e);
        }
      }
    },
    getItem: (key) => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
    });

  const showWorkflowMsg = (msg, type = "info", duration = 2000) => {
    setWorkflowMessage(msg);
    setMessageType(type);
    setShowWorkflow(true);
    setTimeout(() => setShowWorkflow(false), duration);
  };

  const handleImageChange = async (file) => {
    if (!file) return;
    
    // Check file type
    if (!file.type.startsWith("image/")) {
      showWorkflowMsg("Please upload a valid image file.", "error");
      return;
    }
    
    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxUploadSize) {
      showWorkflowMsg(
        `File size (${fileSizeMB.toFixed(2)} MB) exceeds maximum allowed size (${maxUploadSize} MB)`,
        "error"
      );
      return;
    }
    
    const base64Image = await fileToBase64(file);
    setSelectedFile(file);
    setSelectedImage(base64Image);
    setPredictedProduct(null);
    setConfidence(null);
    setLowestPriceData(null);
    showWorkflowMsg("Image uploaded successfully!", "success");
  };

  const handleFileInput = (e) => handleImageChange(e.target.files[0]);
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleImageChange(e.dataTransfer.files[0]);
  };

  const comparePrices = async () => {
    if (!selectedFile)
      return showWorkflowMsg("Please upload an image first!", "error");
    setIsComparing(true);
    showWorkflowMsg("Analyzing image...", "info");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await axios.post(
        "http://localhost:8000/api/compare",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const productName = res.data.predicted_product;
      const productConfidence = res.data.confidence;
      setPredictedProduct(productName);
      setConfidence(productConfidence);

      showWorkflowMsg("Fetching prices...", "info");

      const priceRes = await axios.post(
        "http://localhost:8000/api/price/get-lowest-price",
        { product_name: productName }
      );

      if (priceRes.data.lowest_price) setLowestPriceData(priceRes.data);
      else {
        setLowestPriceData(null);
        showWorkflowMsg("No price data found.", "info");
      }

      // Get current user - use email from logged in user, or guest
      let currentUser = localStorage.getItem("currentUser");
      if (!currentUser || currentUser === "guest") {
        // Try to get user email from localStorage
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            currentUser = user.email || "guest";
            localStorage.setItem("currentUser", currentUser);
          } catch (e) {
            currentUser = "guest";
          }
        } else {
          currentUser = "guest";
        }
      }
      
      const userHistoryKey = `comparisonHistory_${currentUser}`;
      const comparisonData = {
        image: selectedImage,
        predictedProduct: productName,
        confidence: productConfidence,
        lowestPriceData: priceRes.data || null,
        timestamp: new Date().toISOString(),
      };

      let history = JSON.parse(safeStorage.getItem(userHistoryKey)) || [];
      history.unshift(comparisonData);

      if (history.length > 10) history = history.slice(0, 10);

      safeStorage.setItem(userHistoryKey, JSON.stringify(history));
      safeStorage.setItem("latestComparison", JSON.stringify(comparisonData));
      
      // Dispatch event to notify history components
      window.dispatchEvent(new CustomEvent("userChanged"));

      // Navigate to Result page with state so it can display the content
      navigate("/result", {
        state: {
          predictedProduct: productName,
          lowestPriceData: priceRes.data,
          selectedImage,
        },
      });
    } catch (err) {
      console.error(err);
      showWorkflowMsg(
        err.response?.data.detail || "Error analyzing image.",
        "error"
      );
      setLowestPriceData(null);
    } finally {
      setIsComparing(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setSelectedImage(null);
    setPredictedProduct(null);
    setConfidence(null);
    setLowestPriceData(null);
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-logo">Compario</div>
        <ul className="sidebar-menu">
          <li onClick={() => navigate("/home")}>Home</li>
          <li onClick={() => navigate("/comparison")}>History</li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Workflow Toast */}
        <AnimatePresence>
          {showWorkflow && (
            <motion.div
              className={`workflow-message ${messageType}`}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {messageType === "success" && <FaCheckCircle />}
              {messageType === "error" && <FaExclamationTriangle />}
              <span>{workflowMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Card */}
        <div className="upload-card-wrapper">
          <h2 className="section-title">Upload Your Product</h2>
          <div
            className={`upload-card ${isDragging ? "drag-over" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="upload-card-inner">
              <div className="upload-area">
                {!selectedImage ? (
                  <>
                    <input
                      type="file"
                      id="imageUpload"
                      accept="image/*"
                      onChange={handleFileInput}
                      style={{ display: "none" }}
                    />
                    <label htmlFor="imageUpload" className="upload-label">
                      <FaUpload size={56} color="#f97316" />
                      <p>Click or Drag & Drop to Upload</p>
                    </label>
                  </>
                ) : (
                  <div className="preview-wrapper">
                    <motion.img
                      src={selectedImage}
                      alt="Preview"
                      className="preview-image"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                    <button className="remove-image-btn" onClick={resetUpload}>
                      ×
                    </button>
                  </div>
                )}
              </div>

              <div className="upload-actions">
                {!selectedImage && (
                  <div className="hint-block">
                    <h4>Tips</h4>
                    <ul>
                    <li>Use a clear image of the product.</li> <li>Include the package or label if possible.</li> <li>Proper lighting helps in better recognition.</li>
                    </ul>
                  </div>
                )}

                <div className="action-row">
                  <button
                    className={`compare-btn ${isComparing ? "loading" : ""}`}
                    onClick={comparePrices}
                    disabled={isComparing}
                  >
                    {isComparing ? "Comparing..." : "Compare Prices"}
                  </button>
                </div>

                {predictedProduct && (
                  <div className="mini-result">
                    <strong>Detected:</strong>
                    <div className="mini-product">{predictedProduct}</div>
                    <div className="mini-confidence">
                      Confidence: {confidence?.toFixed(2)}%
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Result Card */}
        {predictedProduct && lowestPriceData && (
          <motion.div
            className="result-wrapper"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="result-card">
              <h2 className="result-heading">Your Deals</h2>

              {/* Product Info */}
              <div className="product-info">
                <p>
                  <span className="label">Product Name:</span>{" "}
                  <strong>{predictedProduct}</strong>
                </p>
                <p>
                  <span className="label">Confidence:</span>{" "}
                  <strong>{confidence?.toFixed(2)}%</strong>
                </p>
              </div>

              {/* Best Deal */}
              {(() => {
                const norm = (s) => (s || "").toLowerCase().trim();
                const byUrl = (arr) =>
                  arr.find(
                    (i) => norm(i.url) === norm(lowestPriceData.product_url)
                  );
                const bySite = (arr) =>
                  arr.find((i) => norm(i.site) === norm(lowestPriceData.site));
                const byMinPrice = (arr) => {
                  const list = arr.filter((i) => typeof i.price === "number");
                  if (!list.length) return undefined;
                  return list.reduce(
                    (min, cur) => (cur.price < min.price ? cur : min),
                    list[0]
                  );
                };
                const all = Array.isArray(lowestPriceData.all_prices)
                  ? lowestPriceData.all_prices
                  : [];
                const bestDealDetails =
                  byUrl(all) || bySite(all) || byMinPrice(all) || {};
                const bestDelivery =
                  bestDealDetails.delivery ||
                  bestDealDetails.delivery_date ||
                  lowestPriceData.delivery ||
                  lowestPriceData.delivery_date ||
                  "Check on site";
                const bestRating =
                  typeof bestDealDetails.rating === "number" &&
                  !Number.isNaN(bestDealDetails.rating)
                    ? bestDealDetails.rating
                    : typeof lowestPriceData.rating === "number" &&
                      !Number.isNaN(lowestPriceData.rating)
                    ? lowestPriceData.rating
                    : "No rating";
                return (
                  <div className="best-deal-card">
                    <h3>Best Deal</h3>
                    <div className="featured-site-card">
                      <img
                        src={`/assets/logos/${lowestPriceData.site.toLowerCase()}.png`}
                        alt={lowestPriceData.site}
                        onError={(e) =>
                          (e.target.src = "/assets/logos/default.png")
                        }
                      />
                      <div className="featured-info">
                        <span className="site-name">
                          {lowestPriceData.site}
                        </span>
                        <span className="lowest-price">
                          ₹{lowestPriceData.lowest_price}
                        </span>
                        {/* Delivery information (always show with fallback) */}
                        <div className="delivery-info">
                          🚚 <strong>Delivery:</strong> {bestDelivery}
                        </div>
                        {/* Rating information (always show with fallback) */}
                        <div className="rating-info">
                          ⭐ <strong>Rating:</strong>{" "}
                          {typeof bestRating === "number" &&
                          !Number.isNaN(bestRating)
                            ? `${bestRating}/5`
                            : "No rating"}
                        </div>
                      </div>
                      <a
                        href={
                          lowestPriceData.all_prices?.find(
                            (item) =>
                              item.site.toLowerCase() ===
                              lowestPriceData.site.toLowerCase()
                          )?.url || "#"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="buy-now-btn"
                        style={{ marginLeft: "auto" }}
                      >
                        Buy Now
                      </a>
                    </div>
                  </div>
                );
              })()}

              {/* Other Deals */}
              {lowestPriceData.all_prices?.length > 0 && (
                <div className="other-deals">
                  <h3>Other Deals</h3>
                  <div className="other-prices-grid">
                    {lowestPriceData.all_prices
                      .filter(
                        (item) =>
                          item.site.toLowerCase() !==
                          lowestPriceData.site.toLowerCase()
                      )
                      .sort((a, b) => a.price - b.price)
                      .map((item, idx) => (
                        <div key={idx} className="price-card">
                          <img
                            src={`/assets/logos/${item.site.toLowerCase()}.png`}
                            alt={item.site}
                            onError={(e) =>
                              (e.target.src = "/assets/logos/default.png")
                            }
                          />
                          <span className="site-name">{item.site}</span>
                          <span className="price">₹{item.price}</span>
                          {/* Delivery info (always show with fallback) */}
                          <div className="delivery-info">
                            Delivery:{" "}
                            {item.delivery ||
                              item.delivery_date ||
                              "Check on site"}
                          </div>
                          {/* Rating info (always show with fallback) */}
                          <div className="rating-info">
                            Rating:{" "}
                            {typeof item.rating === "number" &&
                            !Number.isNaN(item.rating)
                              ? `${item.rating}/5`
                              : "No rating"}
                          </div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="buy-btn"
                          >
                            Buy Now
                          </a>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Review Section */}
        {predictedProduct && lowestPriceData && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <ReviewModule />
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default UploadProduct;
