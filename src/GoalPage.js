import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './GoalPage.css';

const GoalPage = () => {
    const [goal, setGoal] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    const handleNext = () => {
        if (goal) {
            navigate('/emi', { state: { ...location.state, goal } });
        } else {
            alert('Please enter your savings goal.');
        }
    };

    return (
        <div className="goal-page">
            <h2>Set Your Monthly Savings Goal</h2>
            <input
                type="number"
                placeholder="Enter your goal in $"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
            />
            <button onClick={handleNext} className="next-button">Next</button>
        </div>
    );
};

export default GoalPage;
