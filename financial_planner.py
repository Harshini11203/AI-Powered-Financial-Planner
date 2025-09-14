from flask import Flask, request, jsonify
import pandas as pd
import os
import random
from datetime import datetime, timedelta
from werkzeug.utils import secure_filename
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dropout, Dense
import numpy as np
from flask_cors import CORS
import plotly.express as px
from plotly.io import to_json
from datetime import datetime, timedelta
from sklearn.ensemble import RandomForestRegressor
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# def generate_csv_data(file_path):
#     start_date = datetime(2020, 1, 1)
#     end_date = datetime(2024, 1, 1)
#     date_range = [start_date + timedelta(days=x) for x in range(0, (end_date - start_date).days, 30)]

#     categories = ["Food", "Rent", "Transportation", "Entertainment", "Utilities", "Healthcare", "Education", "Savings"]
#     investment_options = ["Stocks", "Bonds", "Mutual Funds", "Cryptocurrency", "Real Estate"]
#     regions = ["Urban", "Suburban", "Rural"]
#     data = []

#     for date in date_range:
#         income = random.randint(3000, 7000)
#         expenses = [(category, random.randint(100, 1000)) for category in categories[:-1]]
#         total_expense = sum(e[1] for e in expenses)
#         savings = income - total_expense
#         investment_choice = random.choice(investment_options)
#         region = random.choice(regions)

#         for category, expense in expenses:
#             data.append({
#                 "Date": date.strftime("%Y-%m-%d"),
#                 "Category": category,
#                 "Amount": expense,
#                 "Income": income if category == "Food" else 0,
#                 "Expense": expense,
#                 "Savings": savings if category == "Savings" else 0,
#                 "Investment": investment_choice if category == "Savings" else None,
#                 "Region": region
#             })

#     df = pd.DataFrame(data)
#     df.to_csv(file_path, index=False)

def preprocess_data(file_path):
    data = pd.read_csv(file_path)
    data['Date'] = pd.to_datetime(data['Date'])
    data['Month'] = data['Date'].dt.to_period('M')
    print("Raw Data Sample:", data.head())
    monthly_summary = data.groupby('Month').agg({
        'Income': 'sum',
        'Expense': 'sum',
        'Savings': 'sum'
    })
    monthly_summary['Net Savings'] = monthly_summary['Income'] - monthly_summary['Expense']
    monthly_summary.index = monthly_summary.index.astype(str)  # If it's a PeriodIndex
    print("Monthly Summary Sample:", monthly_summary.head())
    return monthly_summary, data

def train_model(savings):
    scaler = MinMaxScaler()
    savings_scaled = scaler.fit_transform(savings.values.reshape(-1, 1))
    print("Savings (Scaled):", savings_scaled[:10]) 
    seq_length = 12

    if len(savings_scaled) <= seq_length:
        raise ValueError("Not enough data to create sequences. Need at least 12+ samples.")
    
    #print("Savings Scaled (First 10):", savings_scaled[:10])

    X, y = [], []
    for i in range(len(savings_scaled) - seq_length):
        X.append(savings_scaled[i:i+seq_length])
        y.append(savings_scaled[i+seq_length])
    X, y = np.array(X), np.array(y)

    X = X.reshape((X.shape[0], X.shape[1], 1))
    print("Shape of X:", X.shape)
    print("Shape of y:", y.shape)
    print("Sample X:", X[:2])  # Debug first 2 sequences
    print("Sample y:", y[:2])

    model = Sequential([
        LSTM(50, activation='relu', return_sequences=True, input_shape=(seq_length, 1)),
        Dropout(0.2),
        LSTM(50, activation='relu'),
        Dropout(0.2),
        Dense(1)
    ])

    model.compile(optimizer='adam', loss='mse')
    model.fit(X, y, epochs=20, batch_size=16, verbose=1)

    return model, scaler

def predict_future(model, scaler, savings, future_steps=6):
    seq_length = 12
    last_sequence = scaler.transform(savings.values[-seq_length:].reshape(-1, 1))

    # last_date = savings.index[-1]
    # if isinstance(last_date, pd.Timestamp):
    #     last_date = last_date.strftime("%Y-%m")  # Convert to string
    # elif isinstance(last_date, str):
    #     last_date = pd.to_datetime(last_date).strftime("%Y-%m")

    # future_dates = [(pd.to_datetime(last_date) + pd.DateOffset(months=i+1)).strftime("%Y-%m") for i in range(future_steps)]

    future_predictions = []
    for step in range(future_steps):
        prediction = model.predict(last_sequence.reshape(1, seq_length, 1))
        print(f"Step {step + 1} Prediction (Scaled):", prediction)
        future_predictions.append(prediction[0, 0])
        last_sequence = np.append(last_sequence[1:], prediction, axis=0)

    future_predictions = scaler.inverse_transform(np.array(future_predictions).reshape(-1, 1))
    print("Future Predictions (Inverse Transformed):", future_predictions)  # Debug
    # Ensure future_dates are strings by converting Period to string
    last_date = pd.to_datetime(savings.index[-1])
    future_dates = [(last_date + pd.DateOffset(months=i+1)).strftime("%Y-%m") for i in range(future_steps)]

    # Ensure that we return strings for keys in the response
    predictions_with_dates = [{"Month": date, "Predicted_savings": round(float(pred[0]), 2)} for date, pred in zip(future_dates, future_predictions)]
    return predictions_with_dates

def calculate_emi(principal, rate, months):
    rate = rate / (12 * 100)
    emi = (principal * rate * (1 + rate) ** months) / ((1 + rate) ** months - 1)
    return emi

def emergency_fund_analysis(monthly_summary):
    required_emergency_fund = monthly_summary['Expense'].mean() * 6
    current_savings = monthly_summary['Net Savings'].sum()

    if current_savings >= required_emergency_fund:
        message = f"You have sufficient emergency funds of ₹{required_emergency_fund:.2f} as your current savings is ₹{current_savings}."
        #class_name = "positive"
    else:
        message = f"You need to save ₹{required_emergency_fund - current_savings:.2f} more for emergencies."
        #class_name = "negative"
    
    
    return message

def suggest_investment(savings, risk_appetite):
    if savings <= 0:
        return "Focus on reducing expenses first."
    elif risk_appetite == 'Low':
        return "Invest in Fixed Deposits or Debt Funds."
    elif risk_appetite == 'Medium':
        return "Consider Balanced Mutual Funds or Index Funds."
    elif risk_appetite == 'High':
        return "Explore Equity Mutual Funds or Direct Stocks."
    
def visualize_spending_trends(data):
    # Group data by Category and sum the Amount for the entire dataset
    category_summary = data.groupby('Category')['Amount'].sum()

    # Build compact JSON structure
    graph_data = {
        "labels": category_summary.index.tolist(),  # Categories
        "values": category_summary.values.tolist(),  # Total expense per category
    }

    return graph_data  # Return dictionary, not jsonify

def predict_highest_expense_category(data):
    # Prepare data for prediction
    data['Month'] = data['Date'].dt.to_period('M')
    category_expense = data.groupby(['Month', 'Category'])['Expense'].sum().reset_index()
    category_expense['Month'] = category_expense['Month'].astype(str)
    
    # Pivot to create features (each category becomes a column)
    pivot_data = category_expense.pivot(index='Month', columns='Category', values='Expense').fillna(0)
    pivot_data['Max_Category'] = pivot_data.idxmax(axis=1)  # Target variable for category prediction
    
    # Encode categories
    label_encoder = LabelEncoder()
    pivot_data['Max_Category_Encoded'] = label_encoder.fit_transform(pivot_data['Max_Category'])
    
    X = pivot_data.drop(columns=['Max_Category', 'Max_Category_Encoded'])
    y_category = pivot_data['Max_Category_Encoded']
    
    # Split data for training and testing
    X_train, X_test, y_train, y_test = train_test_split(X, y_category, test_size=0.2, random_state=42)
    
    # Train a Random Forest Classifier for category prediction
    model_category = RandomForestClassifier(random_state=42)
    model_category.fit(X_train, y_train)
    
    # Predict the next month's highest expense category
    next_month_expense = X.iloc[-1:].values  # Last row (features for the next month)
    predicted_category_encoded = model_category.predict(next_month_expense)[0]
    predicted_category = label_encoder.inverse_transform([predicted_category_encoded])[0]
    
    # Now, predict the expense amount for the predicted category using Random Forest Regressor
    # Filter the data for the predicted category and predict the expense
    category_data = category_expense[category_expense['Category'] == predicted_category]
    
    # Use a regression model to predict the next month's expense for the predicted category
    X_expense = category_data[['Month']]  # Features - month (you can add more features here)
    y_expense = category_data['Expense']  # Target - expense
    
    # Convert the 'Month' column to datetime for proper prediction
    X_expense['Month'] = pd.to_datetime(X_expense['Month'], format='%Y-%m')

    # Get the next month
    next_month = X_expense['Month'].max() + pd.DateOffset(months=1)
    next_month_number = next_month.month  # Extract month number

    # Encode months to numerical values for the regression model
    X_expense['Month'] = X_expense['Month'].dt.month  # Use month number (1-12) for prediction
    
    # Train a Random Forest Regressor for expense prediction
    model_expense = RandomForestRegressor(random_state=42)
    model_expense.fit(X_expense[['Month']], y_expense)
    
    # Predict the expense for the next month
    predicted_expense = model_expense.predict([[next_month_number]])[0]  # Predict using next month's month number

    return {"category": predicted_category, "amount": predicted_expense}

@app.route('/analyze', methods=['POST'])
def analyze():
    file = request.files['file']
    goal = int(request.form.get('goal'))
    principal = float(request.form.get('principal'))
    rate = float(request.form.get('rate'))
    months = int(request.form.get('months'))
    risk_appetite = request.form.get('risk_appetite')

    filename = secure_filename(file.filename)
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(file_path)
    monthly_summary, raw_data = preprocess_data(file_path)

    try:
        model, scaler = train_model(monthly_summary['Net Savings'])
        future_predictions = predict_future(model, scaler, monthly_summary['Net Savings'])
    except Exception as e:
        print("Error in training or prediction:", e)
        future_predictions = []
    #future_predictions = scaler.inverse_transform(np.array(future_predictions).reshape(-1, 1))
    #print("Future Predictions (After Inverse Transform):", future_predictions)
    if principal > 0 and rate > 0 and months > 0:
            emi = calculate_emi(principal, rate, months)
    else:
        emi = None

    emi = calculate_emi(principal, rate, months)

    emergency_status = emergency_fund_analysis(monthly_summary)
    print(emergency_status)

    max_expenses = (
        raw_data.groupby(['Month', 'Category'])['Expense']
        .sum()
        .reset_index()
        .sort_values(['Month', 'Expense'], ascending=[True, False])
        .drop_duplicates('Month')
    )

    # Convert Period (Month column) to string
    max_expenses['Month'] = max_expenses['Month'].astype(str)

    # Add max expense category to goal tracking
    max_expense_categories = max_expenses.set_index('Month')[['Category', 'Expense']].to_dict(orient='index')

    monthly_summary['Goal'] = goal
    monthly_summary['Goal Met'] = monthly_summary['Net Savings'] >= goal
    monthly_summary.index = monthly_summary.index.astype(str)
    monthly_summary['Investment Suggestion'] = monthly_summary['Net Savings'].apply(lambda x: suggest_investment(x, risk_appetite))
    # max_expense_categories = max_expenses.set_index('Month')[['Category', 'Expense']].to_dict(orient='index')
    predicted_highest_category = predict_highest_expense_category(raw_data)
    graph_data = visualize_spending_trends(raw_data)
    result = {
        "future_predictions": future_predictions,
        "emi": emi,
        "emergency_status":emergency_status,
        "goal_tracking": {
            "max_expense_category": max_expense_categories,
            "summary": monthly_summary[['Net Savings']].to_dict(orient='index'),
        },
        "investment_suggestions": monthly_summary[['Net Savings', 'Investment Suggestion']].to_dict(orient='index'),
        "graph_data":graph_data,
        "predicted_highest_category": predicted_highest_category, 
    }
    print(result)
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)