import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './VisitorCounter.css';

const VisitorCounter = () => {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const trackAndGetCount = async () => {
      try {
        console.log('[VisitorCounter] Tracking visitor...');
        // Track the visitor
        const trackResponse = await axios.post('http://localhost:8000/api/visitor/track');
        console.log('[VisitorCounter] Track response:', trackResponse.data);
        
        // Get the updated count
        const countResponse = await axios.get('http://localhost:8000/api/visitor/count');
        console.log('[VisitorCounter] Count response:', countResponse.data);
        setCount(countResponse.data.count || 0);
      } catch (error) {
        console.error('[VisitorCounter] Error tracking visitor:', error);
        console.error('[VisitorCounter] Error details:', error.response?.data || error.message);
        // Try to get count even if tracking fails
        try {
          const response = await axios.get('http://localhost:8000/api/visitor/count');
          console.log('[VisitorCounter] Fallback count:', response.data);
          setCount(response.data.count || 0);
        } catch (e) {
          console.error('[VisitorCounter] Error getting visitor count:', e);
        }
      } finally {
        setLoading(false);
      }
    };

    trackAndGetCount();
  }, []);

  return (
    <div className="visitor-counter">
      <span className="visitor-counter-text">
        Live visitors count:{loading ? '...' : count}
      </span>
    </div>
  );
};

export default VisitorCounter;

