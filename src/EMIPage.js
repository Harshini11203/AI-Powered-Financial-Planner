import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './EMIPage.css';

const EMIPage = () => {
    const [principal, setPrincipal] = useState('');
    const [rate, setRate] = useState('');
    const [months, setMonths] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    const handleNext = () => {
        if (principal && rate && months) {
            navigate('/risk', { state: { ...location.state, principal, rate, months } });
        } else {
            alert('Please fill in all the fields.');
        }
    };

    return (
        <div className="emi-page">
            <h2>EMI Calculation</h2>
            <input
                type="number"
                placeholder="Loan Principal ($)"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
            />
            <input
                type="number"
                placeholder="Interest Rate (%)"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
            />
            <input
                type="number"
                placeholder="Tenure (Months)"
                value={months}
                onChange={(e) => setMonths(e.target.value)}
            />
            <button onClick={handleNext} className="next-button">Next</button>
        </div>
    );
};

export default EMIPage;
