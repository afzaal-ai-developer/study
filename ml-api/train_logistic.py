import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
import joblib
import os

# Define paths
DATA_PATH = 'student_data.csv'
MODEL_DIR = 'models'
MODEL_PATH = os.path.join(MODEL_DIR, 'pass_fail_model.pkl')

# Ensure the model directory exists
os.makedirs(MODEL_DIR, exist_ok=True)

def train_model():
    """
    Trains a logistic regression model to predict pass/fail based on student data.
    """
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Data file not found at {DATA_PATH}.")

    # Load data
    df = pd.read_csv(DATA_PATH)

    # Define features (X) and target (y)
    features = ['study_hours', 'avg_previous_score', 'quizzes_taken']
    target = 'pass'
    
    X = df[features].copy() # Use copy to avoid SettingWithCopyWarning
    y = df[target]

    # ADD NOISE (REALISTIC DATA)
    np.random.seed(42)
    # Add noise to continuous features
    X['study_hours'] += np.random.normal(0, 0.5, size=len(X))
    X['avg_previous_score'] += np.random.normal(0, 2.5, size=len(X))
    # Ensure scores and hours don't go below 0

    X.loc[X['study_hours'] < 0, 'study_hours'] = 0
    X.loc[X['avg_previous_score'] < 0, 'avg_previous_score'] = 0
    X.loc[X['avg_previous_score'] > 100, 'avg_previous_score'] = 100


    # Split data into training and testing sets
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Initialize and train the model with regularization
    # C is the inverse of regularization strength; smaller values specify stronger regularization.
    # 'liblinear' solver works well with L1/L2 penalties on smaller datasets.
    # class_weight='balanced' handles imbalanced datasets by weighting classes inversely proportional to their frequencies.
    model = LogisticRegression(random_state=42, penalty='l2', C=0.1, solver='liblinear', class_weight='balanced')
    model.fit(X_train, y_train)

    # Evaluate the model
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    cm = confusion_matrix(y_test, y_pred)
    
    # Save the trained model
    joblib.dump(model, MODEL_PATH)

    # Return structured metrics
    return {
        "message": f"Model trained with {len(df)} data points and saved successfully!",
        "accuracy": accuracy,
        "confusion_matrix": cm.tolist() # Convert numpy array to list for JSON serialization
    }

if __name__ == '__main__':
    # This part is for direct script execution
    try:
        metrics = train_model()
        print("--- Training Successful ---")
        print(metrics['message'])
        print(f"Accuracy: {metrics['accuracy']:.4f}")
        print(f"Confusion Matrix: {metrics['confusion_matrix']}")
        print("--------------------------")
    except Exception as e:
        print(f"An error occurred: {e}")

