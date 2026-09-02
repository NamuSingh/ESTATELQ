import json
import os
import sys
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor

# Ensure stdout handles unicode if possible
if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

def train_and_evaluate():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.abspath(os.path.join(current_dir, ".."))
    data_path = os.path.join(project_root, "data", "properties.csv")
    
    df = pd.read_csv(data_path)
    print(f"Loaded dataset with {len(df)} records.")
    
    # Feature columns and target
    features = ["location", "total_sqft", "bhk", "bath", "balcony"]
    target = "price"
    
    X = df[features]
    y = df[target]
    
    # Split train and test
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    categorical_features = ["location"]
    numerical_features = ["total_sqft", "bhk", "bath", "balcony"]
    
    # Preprocessor
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), numerical_features),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical_features)
        ]
    )
    
    # Models to compare
    models = {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(max_depth=8, random_state=42),
        "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42)
    }
    
    results = {}
    best_model_name = None
    best_r2 = -float("inf")
    best_pipeline = None
    
    for name, model in models.items():
        pipeline = Pipeline(steps=[
            ("preprocessor", preprocessor),
            ("regressor", model)
        ])
        
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        
        mae = float(mean_absolute_error(y_test, y_pred))
        rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
        r2 = float(r2_score(y_test, y_pred))
        
        results[name] = {
            "MAE": round(mae, 4),
            "RMSE": round(rmse, 4),
            "R2_Score": round(r2, 4)
        }
        print(f"Model: {name} -> MAE: INR {mae:.2f}L | RMSE: INR {rmse:.2f}L | R^2: {r2:.4f}")
        
        if r2 > best_r2:
            best_r2 = r2
            best_model_name = name
            best_pipeline = pipeline

    print(f"\nBest Model Selected: {best_model_name} with R^2 = {best_r2:.4f}")
    
    # Save the best complete pipeline as model.joblib
    model_save_path = os.path.join(current_dir, "model.joblib")
    joblib.dump(best_pipeline, model_save_path)
    print(f"Saved best model to {model_save_path}")
    
    # Also save preprocessor separately for modularity
    prep_save_path = os.path.join(current_dir, "preprocessing.joblib")
    joblib.dump(preprocessor, prep_save_path)
    print(f"Saved preprocessor to {prep_save_path}")
    
    # Save metrics JSON
    metrics_data = {
        "best_model": best_model_name,
        "best_r2": round(best_r2, 4),
        "comparison": results,
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "features": features
    }
    metrics_path = os.path.join(current_dir, "model_metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics_data, f, indent=2)
    print(f"Saved metrics summary to {metrics_path}")

if __name__ == "__main__":
    train_and_evaluate()
