// Minimal test app to verify React is working
import React from 'react';

const TestApp = () => {
  return (
    <div style={{
      padding: '40px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f0f0f0',
      minHeight: '100vh',
      textAlign: 'center'
    }}>
      <h1 style={{ color: '#333', fontSize: '32px' }}>✅ React is Working!</h1>
      <p style={{ color: '#666', fontSize: '18px', marginTop: '20px' }}>
        If you see this, React is rendering correctly.
      </p>
      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#10b981',
        color: 'white',
        borderRadius: '8px',
        display: 'inline-block'
      }}>
        Current Time: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
};

export default TestApp;

