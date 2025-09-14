import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './RiskPage.css';

const RiskPage = () => {
    const [risk, setRisk] = useState('Medium');
    const navigate = useNavigate();
    const location = useLocation();

    const handleAnalyze = () => {
        navigate('/results', { state: { ...location.state, risk } });
    };

    return (
        <div className="risk-page">
            <h2>Set Your Risk Appetite</h2>
            <select value={risk} onChange={(e) => setRisk(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
            </select>
            <button onClick={handleAnalyze} className="analyze-button">
                Plan Analysis
            </button>
        </div>
    );
};

export default RiskPage;
