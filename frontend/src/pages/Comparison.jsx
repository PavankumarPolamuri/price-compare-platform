import React, { useEffect, useState } from "react";
import "./Comparison.css";
import Navbar1 from "../components/Navbar1";

const Comparison = () => {
  const [history, setHistory] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const adminAuth = localStorage.getItem("isAdminAuthenticated");
    setIsAdmin(adminAuth === "true");
  }, []);

  const loadHistory = () => {
    const currentUser = localStorage.getItem("currentUser") || "guest";
    const userHistoryKey = `comparisonHistory_${currentUser}`;
    const data = JSON.parse(localStorage.getItem(userHistoryKey)) || [];
    setHistory(data);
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

  const handleRemove = (index) => {
    const currentUser = localStorage.getItem("currentUser") || "guest";
    const userHistoryKey = `comparisonHistory_${currentUser}`;
    const newHistory = [...history];
    newHistory.splice(index, 1);
    localStorage.setItem(userHistoryKey, JSON.stringify(newHistory));
    setHistory(newHistory);
    if (expandedIndex === index) setExpandedIndex(null);
  };

  const handleClearAll = () => {
    const currentUser = localStorage.getItem("currentUser") || "guest";
    const userHistoryKey = `comparisonHistory_${currentUser}`;
    localStorage.removeItem(userHistoryKey);
    setHistory([]);
    setExpandedIndex(null);
  };

  const toggleDetails = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="comparison-page">
      <Navbar1
        navItemsOverride={[
          ...(!isAdmin ? [{ label: "About Us", path: "/about" }] : []), // Remove "About Us" for admin
          { label: "Profile", path: "/ProfilePage" },
          { label: "Home", path: "/home" },
          ...(!isAdmin ? [{ label: "Contact", path: "/home#contact" }] : []), // Remove "Contact" for admin
          ...(isAdmin ? [{ label: "Admin Dashboard", path: "/admin/dashboard" }] : []),
        ]}
      />

      <div className="comparison-header">
        <h1 className="comparison-title">Product Comparison History</h1>
        {history.length > 0 && (
          <button className="clear-all-btn" onClick={handleClearAll}>
            Clear All History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="no-history-text">No comparison history available.</p>
      ) : (
        <div className="comparison-grid">
          {history.map((comparison, index) => {
            const isExpanded = expandedIndex === index;
            return (
              <div
                className={`comparison-card ${isExpanded ? "expanded" : ""}`}
                key={index}
              >
                {/* Basic Info */}
                <div className="uploaded-product">
                  <img
                    src={comparison.image}
                    alt={comparison.predictedProduct}
                    className="uploaded-image"
                  />
                  <h2>{comparison.predictedProduct}</h2>
                </div>

                <button
                  className="view-details-btn"
                  onClick={() => toggleDetails(index)}
                >
                  {isExpanded ? "Hide Details" : "View Details"}
                </button>

                {/* Expanded Details */}
                <div className={`expanded-details ${isExpanded ? "show" : ""}`}>
                  {comparison.lowestPriceData && (
                    <>
                      <div className="price-info">
                        <p>
                          Lowest Price: ₹
                          {comparison.lowestPriceData.lowest_price}
                        </p>
                        <p>
                          Site:{" "}
                          <a
                            href={comparison.lowestPriceData.product_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {comparison.lowestPriceData.site}
                          </a>
                        </p>
                      </div>

                      {comparison.lowestPriceData.all_prices?.length > 0 && (
                        <div className="other-prices-grid">
                          {comparison.lowestPriceData.all_prices.map(
                            (item, idx) => (
                              <div className="price-card" key={idx}>
                                <img
                                  src={`/assets/logos/${String(
                                    item.site || ""
                                  ).toLowerCase()}.png`}
                                  alt={item.site}
                                  onError={(e) =>
                                    (e.target.src = "/assets/logos/default.png")
                                  }
                                />
                                <div className="price-card-info">
                                  <div className="price-card-site">
                                    {item.site || "Site"}
                                  </div>
                                  <div className="price-card-price">
                                    ₹{item.price ?? "-"}
                                  </div>
                                  {item.delivery || item.delivery_date ? (
                                    <div className="price-card-meta">
                                      {item.delivery || item.delivery_date}
                                    </div>
                                  ) : null}
                                  {typeof item.rating === "number" ? (
                                    <div className="price-card-rating">
                                      ⭐ {item.rating}/5
                                    </div>
                                  ) : null}
                                  <a
                                    className="price-card-link"
                                    href={item.url}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    Buy
                                  </a>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </>
                  )}

                  <table className="comparison-table">
                    <thead>
                      <tr>
                        <th>Feature</th>
                        <th>{comparison.predictedProduct}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Price</td>
                        <td>
                          ₹{comparison.lowestPriceData?.lowest_price || "-"}
                        </td>
                      </tr>
                      <tr>
                        <td>Confidence</td>
                        <td>{comparison.confidence?.toFixed(2)}%</td>
                      </tr>
                    </tbody>
                  </table>

                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(index)}
                  >
                    Remove History
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Comparison;
