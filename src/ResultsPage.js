import React from 'react';
import { useLocation } from 'react-router-dom';
import Plot from 'react-plotly.js';
import './ResultsPage.css';

const ResultsPage = () => {
    const location = useLocation();
    const { result } = location.state; // Assuming 'result' contains all analysis data

    return (
        <div className="results-page">
            <h1>Analysis Results</h1>

            {/* Future Predictions */}
            <div className="results-section">
                <h2>Future Predictions</h2>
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
                                <td>${pred.Predicted_savings.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Monthly EMI */}
            <div className="results-section">
                <h2>Monthly EMI</h2>
                <p>Your EMI: <strong>${result.emi.toFixed(2)}</strong></p>
            </div>

            {/* Goal Tracking */}
            <div className="results-section">
                <h2>Goal Tracking</h2>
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
                                    <td>${goalData['Net Savings'].toFixed(2)}</td>
                                    <td>${goalData['Goal'].toFixed(2)}</td>
                                    <td>{goalData['Goal Met'] ? 'Yes' : 'No'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Investment Suggestions */}
            <div className="results-section">
                <h2>Investment Suggestions</h2>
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
            </div>

            {/* Spending Trends Graph */}
            {result.graph_data ? (
                <div className="results-section">
                    <h2>Spending Trends</h2>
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
                </div>
            ) : (
                <p>Loading spending trends...</p>
            )}
        </div>
    );
};

export default ResultsPage;
