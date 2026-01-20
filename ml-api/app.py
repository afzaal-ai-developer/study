from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score
import joblib
import os
from train_logistic import train_model as train_pass_fail_model_script

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Directory to save and load models
MODEL_DIR = 'models'
PERFORMANCE_MODEL_PATH = os.path.join(MODEL_DIR, 'performance_model.pkl')
PASS_FAIL_MODEL_PATH = os.path.join(MODEL_DIR, 'pass_fail_model.pkl')
DATA_PATH = 'data.csv'  # Path to the CSV data file

# Ensure the model directory exists
os.makedirs(MODEL_DIR, exist_ok=True)

@app.route('/train_performance_model', methods=['POST'])
def train_performance_model():
    """
    Trains a linear regression model to predict student performance based on study hours.
    Loads data from data.csv, adds noise, splits into train/test, evaluates, and saves the model.
    Returns training metrics.
    """
    try:
        if not os.path.exists(DATA_PATH):
            return jsonify({"error": f"Data file not found at {DATA_PATH}. Please create data.csv."}), 400

        df = pd.read_csv(DATA_PATH)

        if 'study_hours' not in df.columns or 'performance' not in df.columns:
            return jsonify({"error": "CSV must contain 'study_hours' and 'performance' columns."}), 400

        X = df['study_hours'].values.reshape(-1, 1)  # review
        y = df['performance'].values

        if len(X) < 25:
            return jsonify({"error": "Not enough data points in CSV (at least 2 required)."}), 400

        # ADD NOISE (REALISTIC DATA)
        np.random.seed(42)
        noise = np.random.normal(0, 2, size=len(y))
        y = y + noise

        # Train-test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.3, random_state=42
        )

        model = LinearRegression()
        model.fit(X_train, y_train)

        # Evaluate the model
        y_pred = model.predict(X_test)

        mse = mean_squared_error(y_test, y_pred)

        r2 = r2_score(y_test, y_pred)

        joblib.dump(model, PERFORMANCE_MODEL_PATH)

        return jsonify({
            "message": "Model trained and saved successfully!",
            "intercept": model.intercept_,
            "coef": model.coef_.tolist(),
            "mse": mse,
            "r2_score": r2
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500





@app.route('/predict_performance', methods=['POST'])
def predict_performance():
    """
    Predicts student performance based on study hours using the trained model.
    Expects JSON input with 'study_hours'.
    """
    try:
        if not os.path.exists(PERFORMANCE_MODEL_PATH):
            return jsonify({"error": "Model not trained yet. Please train the model first."}), 400

        model = joblib.load(PERFORMANCE_MODEL_PATH)
        data = request.get_json()

        input_study_hours = data.get('study_hours')
        if input_study_hours is None:
            return jsonify({"error": "Missing 'study_hours' in request body."}), 400

        if isinstance(input_study_hours, (int, float)):
            input_study_hours = [input_study_hours]
        elif not isinstance(input_study_hours, list):
            return jsonify({"error": "'study_hours' must be a number or a list of numbers."}), 400

        prediction_input = np.array(input_study_hours).reshape(-1, 1)
        predictions = model.predict(prediction_input).tolist()

        if len(predictions) == 1:
            return jsonify({"predicted_performance": predictions[0]}), 200

        return jsonify({"predicted_performance": predictions}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500







@app.route('/predict_pass_fail', methods=['POST'])
def predict_pass_fail():
    """
    Predicts pass/fail based on multiple student metrics using the trained logistic regression model.
    Expects JSON with 'study_hours', 'avg_previous_score', 'quizzes_taken'.
    """
    try:
        if not os.path.exists(PASS_FAIL_MODEL_PATH):
            return jsonify({"error": "Pass/fail model not trained yet. Please train the model first."}), 400

        model = joblib.load(PASS_FAIL_MODEL_PATH)
        data = request.get_json()

        # Check for all required features
        required_features = ['study_hours', 'avg_previous_score', 'quizzes_taken']
        if not all(feature in data for feature in required_features):
            return jsonify({"error": f"Missing one or more required features: {required_features}"}), 400
        
        # Create a DataFrame from the input data in the correct order
        input_data = pd.DataFrame([[
            data['study_hours'], 
            data['avg_previous_score'], 
            data['quizzes_taken']
        ]], columns=required_features)

        # Make prediction
        prediction = model.predict(input_data)[0]
        probabilities = model.predict_proba(input_data)[0]

        result_label = "Pass" if prediction == 1 else "Fail"
        
        return jsonify({
            "prediction": result_label,
            "confidence": {
                "Fail": probabilities[0],
                "Pass": probabilities[1]
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500




@app.route('/train_pass_fail_model', methods=['POST'])
def train_pass_fail_model_route():
    """
    Triggers the training of the pass/fail logistic regression model
    and returns structured metrics.
    """
    try:
        metrics = train_pass_fail_model_script()
        return jsonify(metrics), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
