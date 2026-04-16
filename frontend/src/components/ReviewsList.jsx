import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReviewModule from "./Review";
import "./ReviewsList.css";

export default function ReviewsList({ onNavigateToUpload }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadReviews();
  }, []);

  const handleReviewSubmitted = () => {
    // Reload reviews after submission
    loadReviews();
    setShowReviewForm(false);
  };

  const handleSubmitReview = () => {
    if (onNavigateToUpload) {
      onNavigateToUpload();
    } else {
      navigate("/upload-product");
    }
  };

  const loadReviews = () => {
    try {
      const currentUser = localStorage.getItem("currentUser") || "guest";
      const reviewKey = `reviews_${currentUser}`;
      const storedReviews = JSON.parse(localStorage.getItem(reviewKey)) || [];
      setReviews(storedReviews);
    } catch (error) {
      console.error("Error loading reviews:", error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Unknown date";
    try {
      const date = new Date(timestamp);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Unknown date";
    }
  };

  if (loading) {
    return (
      <div className="reviews-loading">
        <p>Loading your reviews...</p>
      </div>
    );
  }

  if (showReviewForm) {
    return (
      <div className="review-form-wrapper">
        <button 
          className="back-to-reviews-btn"
          onClick={() => setShowReviewForm(false)}
        >
          ← Back to Reviews
        </button>
        <ReviewModule onReviewSubmitted={handleReviewSubmitted} />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="reviews-empty">
        <div className="empty-icon">⭐</div>
        <h3>No Reviews Yet</h3>
        <p>You haven't submitted any reviews yet. Share your feedback about Compario!</p>
        <div className="empty-actions">
          <button 
            className="submit-review-btn-empty"
            onClick={() => setShowReviewForm(true)}
          >
            Submit a Review
          </button>
          <button 
            className="compare-product-btn"
            onClick={handleSubmitReview}
          >
            Compare Product & Review
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reviews-list-container">
      <div className="reviews-header">
        <div className="header-left">
          <h2>My Reviews</h2>
          <p className="reviews-count">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
        </div>
        <div className="header-actions">
          <button 
            className="add-review-btn"
            onClick={() => setShowReviewForm(true)}
          >
            + Add Review
          </button>
          <button 
            className="compare-review-btn"
            onClick={handleSubmitReview}
          >
            Compare & Review
          </button>
        </div>
      </div>

      <div className="reviews-grid">
        {reviews.map((review, index) => (
          <motion.div
            key={index}
            className="review-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="review-card-header">
              <div className="review-author">
                <div className="author-avatar">
                  {(review.name || "Anonymous").charAt(0).toUpperCase()}
                </div>
                <div className="author-info">
                  <h4>{review.name || "Anonymous"}</h4>
                  <span className="review-date">{formatDate(review.timestamp)}</span>
                </div>
              </div>
              <div className="review-rating">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={`star-icon ${i < review.rating ? "star-filled" : "star-empty"}`}
                  />
                ))}
              </div>
            </div>
            <div className="review-content">
              <p>{review.comment}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

