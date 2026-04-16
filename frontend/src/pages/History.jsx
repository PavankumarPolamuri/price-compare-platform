import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar1 from "../components/Navbar1";
import "./History.css";

const History = ({ hideNavbar = false }) => {
  const [history, setHistory] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    setIsAdmin(adminAuth === "true");
  }, []);

  const loadHistory = () => {
    try {
      const currentUser = localStorage.getItem("currentUser") || "guest";
      const key = `comparisonHistory_${currentUser}`;
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      setHistory(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      console.error("Failed to load history", e);
      setHistory([]);
    }
  };

  useEffect(() => {
    loadHistory();
    
    // Listen for storage changes (when user changes or history is updated)
    const handleStorageChange = (e) => {
      if (e.key === "currentUser" || (e.key && e.key.startsWith("comparisonHistory_"))) {
        loadHistory();
      }
    };
    
    // Listen for custom user change events
    const handleUserChange = () => {
      loadHistory();
    };
    
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userChanged", handleUserChange);
    
    // Also check periodically in case localStorage is updated in the same window (every 2 seconds)
    const interval = setInterval(() => {
      loadHistory();
    }, 2000);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userChanged", handleUserChange);
      clearInterval(interval);
    };
  }, []);

  const handleCompareAgain = (entry) => {
    // Navigate to result with the same state the upload page uses
    navigate("/result", {
      state: {
        predictedProduct: entry.predictedProduct,
        lowestPriceData: entry.lowestPriceData,
        selectedImage: entry.image,
      },
    });
  };

  return (
    <div className="history-page-container">
      {!hideNavbar && (
        <Navbar1
          navItemsOverride={[
            ...(!isAdmin ? [{ label: "About Us", path: "/about" }] : []), // Remove "About Us" for admin
            { label: "Profile", path: "/ProfilePage" },
            { label: "Home", path: "/home" },
            ...(!isAdmin ? [{ label: "Contact", path: "/home#contact" }] : []), // Remove "Contact" for admin
            ...(isAdmin ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }] : []),
          ]}
        />
      )}

      <div className="history-content">
        <div className="history-header">
          <h1>Search History</h1>
          <p>Your recent product comparisons</p>
        </div>

        {history.length === 0 ? (
          <div className="no-history">
            <p>
              No comparisons yet. Try uploading a product to compare prices.
            </p>
          </div>
        ) : (
          <div className="history-grid">
            {history.map((item, idx) => (
              <div key={idx} className="history-card">
                <div className="history-card-header">
                  <span className="history-date">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="history-card-content">
                  <div className="history-image">
                    <img src={item.image} alt={item.predictedProduct} />
                  </div>
                  <div className="product-info">
                    <h3>{item.predictedProduct}</h3>
                    {typeof item.confidence === "number" && (
                      <div className="confidence">
                        Confidence: {item.confidence.toFixed(2)}%
                      </div>
                    )}

                    <div className="price-info">
                      <span className="best-price-label">Best Price:</span>
                      <span className="best-price-value">
                        {item.lowestPriceData?.lowest_price
                          ? `₹${item.lowestPriceData.lowest_price}`
                          : "-"}
                      </span>
                    </div>

                    <div className="platform-info">
                      <span className="platform-label">Best Deal on:</span>
                      <span className="platform-value">
                        {item.lowestPriceData?.site || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="history-card-actions">
                  <button
                    className="compare-again-btn"
                    onClick={() => handleCompareAgain(item)}
                  >
                    Compare Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
