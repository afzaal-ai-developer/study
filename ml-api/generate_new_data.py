import pandas as pd
import numpy as np

def generate_student_data(num_samples=1000, seed=42):
    np.random.seed(seed)

    # Generate features
    study_hours = np.random.normal(loc=6, scale=2, size=num_samples)
    study_hours = np.clip(study_hours, 0, 15) # Clip to realistic hours

    avg_previous_score = np.random.normal(loc=70, scale=10, size=num_samples)
    avg_previous_score = np.clip(avg_previous_score, 40, 95) # Clip to realistic scores

    quizzes_taken = np.random.poisson(lam=5, size=num_samples)
    quizzes_taken = np.clip(quizzes_taken, 0, 15) # Clip to realistic numbers

    # Introduce some correlation and randomness for 'pass' outcome
    # Higher study_hours, avg_previous_score, quizzes_taken -> higher probability of passing
    # Using a logistic-like function for probability
    
    # Coefficients for features (tune these for desired correlation)
    coef_study = 0.5
    coef_score = 0.1
    coef_quizzes = 0.2
    
    # Base probability / intercept - adjusted for better balance
    intercept = -10 # Adjusted from -4 to -10 for much more fails

    # Linear combination of features
    linear_combination = (
        intercept 
        + coef_study * study_hours 
        + coef_score * avg_previous_score 
        + coef_quizzes * quizzes_taken
        + np.random.normal(loc=0, scale=1.5, size=num_samples) # Add more inherent randomness
    )
    
    # Convert to probability using sigmoid function
    probabilities = 1 / (1 + np.exp(-linear_combination))
    
    # Determine pass/fail based on probability
    # More noise: Pass if probability > random threshold (centered around 0.5 now)
    pass_fail = (probabilities > np.random.uniform(0.4, 0.6, size=num_samples)).astype(int) # Adjusted random threshold

    df = pd.DataFrame({
        'study_hours': study_hours.round(1),
        'avg_previous_score': avg_previous_score.round(0),
        'quizzes_taken': quizzes_taken,
        'pass': pass_fail
    })
    
    return df

if __name__ == "__main__":
    new_df = generate_student_data(num_samples=1000)
    output_path = 'student_data.csv'
    new_df.to_csv(output_path, index=False)
    print(f"Generated new student_data.csv with {len(new_df)} samples to {output_path}")
    print("\nFirst 5 rows:")
    print(new_df.head())
    print("\nValue counts for 'pass' column:")
    print(new_df['pass'].value_counts())
