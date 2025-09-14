import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = () => {
        if (file) {
            navigate('/goal', { state: { file } });
        } else {
            alert('Please upload a file first.');
        }
    };

    return (
        <div className="home-page">
            <h1>Financial Planning Tool</h1>
            <p>
                Welcome to our financial planning tool! This application helps you track
                your expenses, calculate EMI, and plan your savings effectively based on
                your financial goals.
            </p>
            <div className="upload-section">
                <h3>Upload Your Financial Expenses</h3>
                <input type="file" accept=".csv" onChange={handleFileChange} />
                <button onClick={handleUpload} className="upload-button">
                    Upload and Continue
                </button>
            </div>
        </div>
    );
};

export default HomePage;
