import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from 'react-router-dom'

// Error handling for root rendering
console.log('🔍 main.jsx is loading...');

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('❌ Root element not found!');
  document.body.innerHTML = '<div style="padding: 40px; font-family: Arial; text-align: center; background: #fee2e2; color: #991b1b;"><h1>Error: Root element not found</h1><p>Please check index.html</p></div>';
} else {
  console.log('✅ Root element found');
  
  // Clear any fallback content
  rootElement.innerHTML = '';
  
  try {
    console.log('✅ Creating React root...');
    const root = createRoot(rootElement);
    
    console.log('✅ Rendering React app...');
    root.render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );
    
    console.log('✅ React app rendered successfully');
  } catch (error) {
    console.error('❌ Error rendering React app:', error);
    console.error('Error stack:', error.stack);
    rootElement.innerHTML = `
      <div style="padding: 40px; font-family: Arial; text-align: center; background: #fee2e2; color: #991b1b; min-height: 100vh;">
        <h1>Error Loading Application</h1>
        <p><strong>Error:</strong> ${error.message}</p>
        <pre style="background: #fff; padding: 20px; margin: 20px 0; text-align: left; overflow: auto; max-width: 800px; margin-left: auto; margin-right: auto;">${error.stack}</pre>
        <button onclick="window.location.reload()" style="padding: 12px 24px; margin-top: 20px; background: #dc2626; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
          Reload Page
        </button>
        <p style="margin-top: 20px; color: #666;">Check the browser console (F12) for more details</p>
      </div>
    `;
  }
}
