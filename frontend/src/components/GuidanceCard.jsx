import React from 'react';
import './GuidanceCard.css';

const GuidanceCard = ({ step, title, description, icon }) => {
  return (
    <div className="guidance-card">
      <div className="icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="step">Step {step}</span>
    </div>
  );
};

export default GuidanceCard;
