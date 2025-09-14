import React, { useState } from 'react';
import axios from 'axios';
import Plot from 'react-plotly.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Spinner } from 'react-bootstrap';

const FinancialForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [userData, setUserData] = useState({
    file: null,
    goal: '',
    principal: '',
    rate: '',
    months: '',
    riskAppetite: 'Medium',
    result: null,
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => prev - 1);
  const updateUserData = (data) => setUserData((prev) => ({ ...prev, ...data }));

  const handleSubmit = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append('file', userData.file);
    formData.append('goal', userData.goal);
    formData.append('principal', userData.principal);
    formData.append('rate', userData.rate);
    formData.append('months', userData.months);
    formData.append('risk_appetite', userData.riskAppetite);

    try {
      const response = await axios.post('http://localhost:5000/analyze', formData);
      setUserData((prev) => ({ ...prev, result: response.data }));
      console.log(userData.result)
      setError(null);
      nextStep();
    } catch (err) {
      setError('Failed to analyze data. Please try again.');
    } finally {
      setLoading(false); // Set loading to false after submission
    }
  };

  if (loading) {
    return (
      <div className="loading-screen d-flex flex-column justify-content-center align-items-center vh-100">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <h2 className="mt-3">Analyzing your data</h2>
      </div>
    );
  }

  return (
    <div className="container my-5"
    // style={{
    //   backgroundColor: '#f8f9fa',
    //   borderRadius: '8px',
    //   boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    // }}
    >
      {currentStep === 1 && (
        <div className="text-center">
          <h1 className="mb-4">FINANCIAL PLANNER</h1>
          <p className="mb-4">
            This project helps you analyze your financial expenses and track savings goals while offering personalized investment suggestions.
            Let's get started!
          </p>
          <div className="mb-3">
            <p>Upload your financial expenses CSV file</p>
            <input
              type="file"
              className="form-control"
              accept=".csv"
              onChange={(e) => updateUserData({ file: e.target.files[0] })}
            />
          </div>
          <button className="btn btn-primary" onClick={nextStep}>Next</button>
        </div>
      )}

      {currentStep === 2 && (
        <div>
          <h2 className="text-center mb-4">GOAL TRACKING</h2>
          <div className="mb-3">
            <h5>How much would you like to set as your monthly savings goal?</h5>
            <input
              type="number"
              className="form-control"
              value={userData.goal}
              onChange={(e) => updateUserData({ goal: e.target.value })}
              placeholder="Enter your savings goal (₹)"
            />

          </div>
          <div className="mb-3">
            <h2 className="text-center mb-4">RISK APPETITE</h2>
            <h5>How much risk are you comfortable taking with your investments?</h5>
            <select
              className="form-select"
              value={userData.riskAppetite}
              onChange={(e) => updateUserData({ riskAppetite: e.target.value })}
            >
              <option value="Low">Low (Stable and secure)</option>
              <option value="Medium">Medium (Balanced risk and returns)</option>
              <option value="High">High (Higher risk for greater returns)</option>
            </select>
          </div>
          <div className="d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={prevStep}>
              Back
            </button>
            <button className="btn btn-primary" onClick={nextStep}>
              Next
            </button>
          </div>
        </div>
      )}


      {currentStep === 3 && (
        <div>
          <h2 className="text-center mb-4">EMI CALCULATION</h2>
          <h5 className="mb-4 text-center">Provide the loan details to calculate your EMI:</h5>
          <div className="mb-3">
            <label>Loan Principal</label>
            <input
              type="number"
              className="form-control"
              value={userData.principal}
              onChange={(e) => updateUserData({ principal: e.target.value })}
              placeholder="Loan Principal (₹)"
            />
          </div>
          <div className="mb-3">
            <label>Interest Rate</label>
            <input
              type="number"
              className="form-control"
              value={userData.rate}
              onChange={(e) => updateUserData({ rate: e.target.value })}
              placeholder="Interest Rate (%)"
            />
          </div>
          <div className="mb-3">
            <label>Loan Tenure</label>
            <input
              type="number"
              className="form-control"
              value={userData.months}
              onChange={(e) => updateUserData({ months: e.target.value })}
              placeholder="Loan Tenure (months)"
            />
          </div>
          <div className="d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={prevStep}>
              Back
            </button>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>
      )}

      {currentStep === 4 && userData.result && (
        <div>
          <div className="text-center">
            <h2>FINANCIAL SUMMARY</h2>
            <p>A comprehensive overview of your financial performance, highlighting key metrics and insights to help you understand your current financial health.</p>
          </div>

          <h3>PROJECTED SAVINGS</h3>
          <p>Visualize your predicted savings over the upcoming months based on your current financial data and trends.</p>
          {userData.result.future_predictions && (
            <div style={{ textAlign: 'center' }}>
              <Plot
                data={[
                  {
                    x: userData.result.future_predictions.map((pred) => pred.Month),
                    y: userData.result.future_predictions.map((pred) => pred.Predicted_savings),
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: 'Predicted Savings',
                  },
                ]}
                layout={{
                  title: 'Future Predictions',
                  xaxis: { title: 'Month' },
                  yaxis: { title: 'Predicted Savings (₹)' },
                }}
              />
            </div>
          )}

          <h3>TOP EXPENSE CATEGORY</h3>
          <p>Discover which categories are projected to take up the largest portions of your expenses, helping you plan and manage your budget more effectively.</p>
          <p>
            Based on the analysis, your predicted highest expense category is{' '}
            <strong>{userData.result.predicted_highest_category.category}</strong> with an expected expense of{' '}
            <strong>₹{userData.result.predicted_highest_category.amount?.toFixed(2)}</strong>.
          </p>

          <h3>EMI BREAKDOWN</h3>
          <p>Get a detailed calculation of your Equated Monthly Installment (EMI) based on your loan details, ensuring you're prepared for future payments.</p>
          <p>₹{userData.result.emi?.toFixed(2)}</p>

          <h3>EMERGENCY FUND STATUS</h3>
          <p>An analysis of your emergency fund, evaluating whether you have sufficient savings to cover unexpected expenses or financial emergencies.</p>
          <p>{userData.result.emergency_status}</p>

          <h3>EXPENSE INSIGHTS BY YEAR</h3>
          <p>Dive into a year-by-year breakdown of your spending across various categories, understanding patterns and identifying areas for potential savings.</p>

          <div className="accordion" id="goalTrackingAccordion">
            {[...new Set(Object.keys(userData.result.goal_tracking.max_expense_category).map((key) => key.split('-')[0]))].map((year, index) => {
              const yearData = Object.entries(userData.result.goal_tracking.max_expense_category)
                .filter(([month]) => month.startsWith(year))
                .reduce((acc, [month, data]) => {
                  const category = data.Category || 'N/A';
                  if (!acc[category]) {
                    acc[category] = { totalExpense: 0, months: [] };
                  }
                  acc[category].totalExpense += data.Expense;
                  acc[category].months.push(month.split('-')[1]);
                  return acc;
                }, {});

              return (
                <div className="accordion-item" key={year}>
                  <h2 className="accordion-header" id={`heading-${year}`}>
                    <button
                      className={`accordion-button ${index === 0 ? '' : 'collapsed'}`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#collapse-${year}`}
                      aria-expanded={index === 0 ? 'true' : 'false'}
                      aria-controls={`collapse-${year}`}
                    >
                      {year}
                    </button>
                  </h2>
                  <div
                    id={`collapse-${year}`}
                    className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                    aria-labelledby={`heading-${year}`}
                    data-bs-parent="#goalTrackingAccordion"
                  >
                    <div className="accordion-body">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Category</th>
                            <th>Total Expense ($)</th>
                            <th>Months</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(yearData).map(([category, data]) => (
                            <tr key={category}>
                              <td>{category}</td>
                              <td>{data.totalExpense.toFixed(2)}</td>
                              <td>{data.months.join(', ')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '20px' }}> </div>

          <h3>INVESTMENT OPPORTUNITIES</h3>
          <p>Personalized investment suggestions tailored to your financial goals and risk appetite, guiding you toward maximizing your returns.</p>
          <div className="tabs-container">
            <div className="tabs-header">
              {[...new Set(Object.keys(userData.result.investment_suggestions).map((key) => key.split('-')[0]))].map((year, index) => (
                <button
                  key={index}
                  className={`btn btn-outline-primary me-2 tab-button ${index === 0 ? 'active' : ''}`}
                  onClick={(e) => {
                    document.querySelectorAll('.tab-button').forEach((btn) => btn.classList.remove('active'));
                    e.target.classList.add('active');
                    document.querySelectorAll('.tab-content').forEach((content) => (content.style.display = 'none'));
                    document.getElementById(`tab-${year}`).style.display = 'block';
                  }}
                >
                  {year}
                </button>
              ))}
            </div>
            <div className="tabs-content mt-3">
              {[...new Set(Object.keys(userData.result.investment_suggestions).map((key) => key.split('-')[0]))].map((year) => (
                <div
                  key={year}
                  id={`tab-${year}`}
                  className="tab-content"
                  style={{ display: year === '2020' ? 'block' : 'none' }}
                >
                  <div className="row">
                    {Object.entries(userData.result.investment_suggestions)
                      .filter(([month]) => month.startsWith(year))
                      .map(([month, suggestion], index) => (
                        <div key={index} className="col-md-4 mb-3">
                          <div className="card">
                            <div className="card-body">
                              <h5 className="card-title">{month}</h5>
                              <p className="card-text">
                                <strong>Net Savings:</strong>{' '}
                                <span style={{ color: suggestion['Net Savings'] < 0 ? '#de2d26' : '#2ca25f' }}>
                                  ₹{suggestion['Net Savings'] !== undefined ? suggestion['Net Savings'] : '0.00'}
                                </span>
                              </p>
                              <p className="card-text">
                                <strong>Suggestion:</strong>{' '}
                                {suggestion['Investment Suggestion'] ? suggestion['Investment Suggestion'] : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <h2>SPENDING DISTRIBUTION</h2>
          <p>A pie chart visualization of your expenses across different categories, offering a clear picture of where your money goes.</p>
          {userData.result.graph_data && (
            <div style={{ textAlign: 'center' }}>
              <Plot
                data={[
                  {
                    labels: userData.result.graph_data.labels,
                    values: userData.result.graph_data.values,
                    type: 'pie',
                  },
                ]}
                layout={{ title: 'Expense Category Distribution' }}
              />
            </div>
          )
          }

          <div className="d-flex justify-content-between mt-4">
            <button className="btn btn-secondary" onClick={prevStep}>Back</button>
            <button className="btn btn-success" onClick={() => setCurrentStep(1)}>Restart</button>
          </div>
        </div >
      )}
    </div >
  );
};

export default FinancialForm;