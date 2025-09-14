import React, { useState } from 'react';
import axios from 'axios';
import Plot from 'react-plotly.js';
import './AnalysisForm.css';

const AnalysisForm = () => {
    const [file, setFile] = useState(null);
    const [goal, setGoal] = useState('');
    const [principal, setPrincipal] = useState('');
    const [rate, setRate] = useState('');
    const [months, setMonths] = useState('');
    const [riskAppetite, setRiskAppetite] = useState('Medium');
    const [result, setResult] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('file', file);
        formData.append('goal', goal);
        formData.append('principal', principal);
        formData.append('rate', rate);
        formData.append('months', months);
        formData.append('risk_appetite', riskAppetite);

        try {
            const response = await axios.post('http://localhost:5000/analyze', formData);
            console.log(response.data);
            setResult(response.data);
        } catch (error) {
            console.error('Error during analysis:', error);
        }
    };

    return (
        <div className="analysis-form">
            <h2>Financial Analysis Form</h2>
            <form onSubmit={handleSubmit} className="form-container">
                <div className="form-group">
                    <label>Upload CSV File:</label>
                    {/* <label htmlFor="file-upload" className="custom-file-upload">
                        Choose CSV File
                    </label> */}
                    <input
                        type="file"
                        id="file-upload"
                        accept=".csv"
                        onChange={handleFileChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Goal ($):</label>
                    <input type="number" value={goal} onChange={(e) => setGoal(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Loan Principal ($):</label>
                    <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Interest Rate (%):</label>
                    <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Tenure (Months):</label>
                    <input type="number" value={months} onChange={(e) => setMonths(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Risk Appetite:</label>
                    <select value={riskAppetite} onChange={(e) => setRiskAppetite(e.target.value)} required>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>
                <button type="submit" className="submit-button">Analyze</button>
            </form>

            {result && (
                <div className="analysis-results">
                    <h3>Analysis Results:</h3>

                    <h4><strong>Future Predictions:</strong></h4>
                    <table className="result-table">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Predicted Savings ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.future_predictions.map((pred, index) => (
                                <tr key={index}>
                                    <td>{pred.Month}</td>
                                    <td>${pred.Predicted_savings}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <h4><strong>Monthly EMI:</strong></h4>
                    <p>${result.emi.toFixed(2)}</p>

                    <h4><strong>Emergency Fund Analysis:</strong></h4>
                    <p>{result.emergency_status}</p>

                    <h4><strong>Goal Tracking:</strong></h4>
                    <table className="result-table">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Net Savings ($)</th>
                                <th>Goal ($)</th>
                                <th>Goal Met</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.keys(result.goal_tracking).map((month) => {
                                const goalData = result.goal_tracking[month];
                                return (
                                    <tr key={month}>
                                        <td>{month}</td>
                                        <td>{goalData['Net Savings']}</td>
                                        <td>{goalData['Goal']}</td>
                                        <td>{goalData['Goal Met'] ? 'Yes' : 'No'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <h4><strong>Investment Suggestions:</strong></h4>
                    <table className="result-table">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Investment Suggestion</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.keys(result.investment_suggestions).map((month) => {
                                const suggestion = result.investment_suggestions[month];
                                return (
                                    <tr key={month}>
                                        <td>{month}</td>
                                        <td>{suggestion['Investment Suggestion']}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <h2>Spending Trends</h2>
                    {result.graph_data ? (
                        <Plot
                            data={result.graph_data.traces.map((trace) => ({
                                x: result.graph_data.x,
                                y: trace.y,
                                type: 'scatter',
                                mode: 'lines+markers',
                                name: trace.name,
                            }))}
                            layout={{
                                title: 'Enhanced Category-wise Spending Trends',
                                xaxis: { title: 'Month' },
                                yaxis: { title: 'Expense ($)' },
                            }}
                            style={{ width: '100%', height: '100%' }}
                        />
                    ) : (
                        <p>Loading spending trends...</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default AnalysisForm;
