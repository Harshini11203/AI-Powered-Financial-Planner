# AI-Powered-Financial-Planner
A smart financial planning web application that leverages Machine Learning to provide actionable insights from user expense data. Built with **React**, **Flask**, and **Plotly**, the system empowers users to make informed financial decisions through predictions, visualizations, and personalized investment suggestions.

## Short Description

AI-Driven Financial Planner is a full-stack application that allows users to upload expense data in CSV format. The system preprocesses the data, applies **LSTM** for savings prediction and **Random Forest** for behavior analysis, calculates EMIs, and generates interactive dashboards. This enables users to track spending, forecast savings, and receive personalized investment recommendations.

## Problem Statement

Managing personal finances is often difficult due to lack of insight into spending habits, saving potential, and investment opportunities. Existing tools are mostly limited to tracking expenses and lack **predictive intelligence** and **personalized recommendations**.

## Solution

This project addresses the problem by:

* Automating the analysis of user expense data
* Predicting savings trends with time-series forecasting (LSTM)
* Providing EMI calculations for debt management
* Offering personalized investment suggestions using Random Forest analysis
* Delivering interactive dashboards and financial insights with Plotly

## Workflow – Step by Step

1. **User Uploads CSV File** – Expense data with date, category, and amount
2. **Data Preprocessing (Flask)** – Cleaning, aggregation, and formatting
3. **Savings Prediction (LSTM)** – Forecasts monthly savings trends
4. **Behavior Analysis (Random Forest)** – Identifies spending patterns and habits
5. **Financial Calculations** – EMI calculator + summary statistics
6. **Visualization (Plotly)** – Interactive line, bar, and pie charts
7. **Frontend (React.js)** – User dashboard for insights and predictions
8. **Recommendations** – Personalized investment and budgeting advice

## Tech Stack

**Frontend:** React.js, HTML, CSS, JavaScript
**Backend:** Flask (Python)
**Machine Learning:** LSTM (Keras), Random Forest (scikit-learn)
**Data Handling:** pandas, NumPy
**Visualization:** Plotly, Matplotlib
**Others:** Axios, JSON

## Features

* Developed a web app to analyze expenses, predict savings, and calculate EMI.
* Provided personalized investment suggestions for smarter decisions.
* Built with Python, Flask, React, and ML models (LSTM, Random Forest).
* Processed CSV data to deliver real-time financial insights.

## Screenshots

(Add screenshots under `/screenshots`)

* Dashboard View
* CSV Upload Page

## Machine Learning Overview

**LSTM (Long Short-Term Memory):**

* A type of RNN suitable for time-series analysis
* Captures patterns over time to predict savings trends

**Random Forest:**

* Ensemble method combining decision trees
* Classifies financial habits and spending behavior
* Powers personalized investment and spending alerts

## Acknowledgements

* Python Libraries: pandas, NumPy, scikit-learn, keras, matplotlib
* Frontend built with React.js
* Visualizations powered by Plotly

## Future Enhancements

Planned improvements include:

* Transfer learning or hybrid ML approaches for better prediction accuracy
* Advanced financial analytics (credit score integration, risk assessment)
* Deployment as a cloud-based SaaS platform
* Mobile app version for wider accessibility
