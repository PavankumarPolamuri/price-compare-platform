/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, AlertCircle, CheckCircle, MessageSquare, X, Edit } from "lucide-react";
import "./ReviewForm.css";

// --- Animation Variants ---
const formVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, staggerChildren: 0.1 } },
  exit: { opacity: 0, y: -50, transition: { duration: 0.3 } },
};

const formItemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const toastVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.8 } };

export default function ReviewModule({ onReviewSubmitted }) {
  const [view, setView] = useState("initial");
  const [submittedReview, setSubmittedReview] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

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

  const handleFormSubmit = (reviewData) => {
    // Save review to localStorage
    const currentUser = localStorage.getItem("currentUser") || "guest";
    const reviewKey = `reviews_${currentUser}`;
    const reviewToSave = {
      ...reviewData,
      timestamp: new Date().toISOString(),
    };
    
    let reviews = JSON.parse(safeStorage.getItem(reviewKey)) || [];
    reviews.unshift(reviewToSave);
    if (reviews.length > 50) reviews = reviews.slice(0, 50);
    safeStorage.setItem(reviewKey, JSON.stringify(reviews));

    setSubmittedReview(reviewData);
    setView("success");
    setToast({ type: "success", content: "Thank you for your valuable feedback!" });
    
    // Call callback if provided
    if (onReviewSubmitted) {
      setTimeout(() => {
        onReviewSubmitted();
      }, 2000);
    }
  };

  const handleReset = () => {
    setSubmittedReview(null);
    setView("initial");
    setToast(null);
  };

  return (
    <div className="review-module-wrapper">
      <motion.div className="review-module">
        <AnimatePresence>
          {toast && <Toast type={toast.type} content={toast.content} onDismiss={() => setToast(null)} />}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {view === "initial" && <InitialView key="initial" onStartReview={() => setView("form")} />}
          {view === "form" && <ReviewForm key="form" onSubmit={handleFormSubmit} setToast={setToast} />}
          {view === "success" && <SuccessDisplay key="success" review={submittedReview} onReset={handleReset} />}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ====================== InitialView ====================== */
function InitialView({ onStartReview }) {
  return (
    <motion.div key="initial" variants={formVariants} initial="hidden" animate="visible" exit="exit" className="initial-view">
      <img
        src="/assets/logos/logo.svg"
        alt="Compario Logo"
        className="initial-view__logo"
        onError={(e) => {
          // Fallback to a simple placeholder if logo doesn't exist
          e.target.style.display = 'none';
        }}
      />
      <h2 className="initial-view__heading">Found any great deals today?</h2>
      <p className="initial-view__description">
      With your feedback, <strong>Compario </strong>keeps improving to find you the best deals online.
      </p>
      <blockquote className="initial-view__quote">
      Your feedback keeps deal-finding simple and smart.
      </blockquote>
      <motion.button onClick={onStartReview} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} className="initial-view__button">
        <Edit size={18} /> Leave a Review
      </motion.button>
    </motion.div>
  );
}

/* ====================== ReviewForm ====================== */
function ReviewForm({ onSubmit, setToast }) {
  const [rating, setRating] = useState(0);
  const [formData, setFormData] = useState({ name: "", comment: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    setToast(null);
    if (rating === 0) { setToast({ type: "error", content: "Please select a star rating." }); return; }
    if (formData.comment.trim().length < 10) { setToast({ type: "error", content: "Your review must be at least 10 characters long." }); return; }
    onSubmit({ ...formData, rating });
  };

  return (
    <motion.div variants={formVariants} initial="hidden" animate="visible" exit="exit" className="review-form-container">
      <header className="review-form__header">
        <h2 className="review-form__heading"><MessageSquare className="review-form__heading-icon" /> Share Your Feedback</h2>
        <p className="review-form__subheading">Let us know what you think!</p>
      </header>
      <form className="review-form" onSubmit={handleSubmit} noValidate>
        <motion.div variants={formItemVariants}><StarRating rating={rating} setRating={setRating} /></motion.div>
        <motion.input
          variants={formItemVariants}
          type="text"
          placeholder="Your Name (Optional)"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="review-form__input"
        />
        <motion.div className="review-form__textarea-wrapper" variants={formItemVariants}>
          <textarea
            placeholder="Write your review here..."
            rows={5}
            value={formData.comment}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            maxLength={300}
            required
            className="review-form__textarea"
          />
          <span className="review-form__char-counter">{formData.comment.length}/300</span>
        </motion.div>
        <motion.button variants={formItemVariants} type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="review-form__submit-btn">Submit Review</motion.button>
      </form>
    </motion.div>
  );
}

/* ====================== Toast ====================== */
function Toast({ type, content, onDismiss }) {
  const isError = type === "error";
  const toastClasses = `toast ${isError ? "toast--error" : "toast--success"}`;
  return (
    <motion.div variants={toastVariants} initial="hidden" animate="visible" exit="exit" className={toastClasses}>
      <div className="toast__icon">{isError ? <AlertCircle size={20} /> : <CheckCircle size={20} />}</div>
      <span className="toast__content">{content}</span>
      <button onClick={onDismiss} className="toast__dismiss"><X size={18} /></button>
    </motion.div>
  );
}

/* ====================== StarRating ====================== */
function StarRating({ rating, setRating }) {
  const [hover, setHover] = useState(null);
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const isActive = star <= (hover || rating);
        const starClasses = `star-rating__icon ${isActive ? "star-rating__icon--active" : "star-rating__icon--inactive"}`;
        return (
          <motion.div key={star} whileHover={{ scale: 1.2, rotate: 5 }} whileTap={{ scale: 0.9 }} onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(null)} onClick={() => setRating(star)} className="star-rating__star-container">
            <Star size={36} className={starClasses} />
          </motion.div>
        );
      })}
    </div>
  );
}

/* ====================== SuccessDisplay ====================== */
function SuccessDisplay({ review, onReset }) {
  return (
    <motion.div key="preview" className="success-display" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} transition={{ duration: 0.5 }}>
      <CheckCircle size={48} className="success-display__icon" />
      <h3 className="success-display__heading">Thank You, {review.name || "Anonymous"}!</h3>
      <p className="success-display__message">Your feedback has been submitted.</p>
      <div className="success-display__stars">{[...Array(review.rating)].map((_, i) => <Star key={i} size={24} className="success-display__star-icon" />)}</div>
      <blockquote className="success-display__quote">
        <span className="success-display__quote-mark success-display__quote-mark--open">“</span>
        <p className="success-display__quote-text">{review.comment}</p>
        <span className="success-display__quote-mark success-display__quote-mark--close">”</span>
      </blockquote>
      <motion.button onClick={onReset} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="success-display__reset-btn">Submit Another Review</motion.button>
    </motion.div>
  );
}