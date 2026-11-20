import json
import os
import sys

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import (
    GradientBoostingRegressor,
    RandomForestRegressor
)
from sklearn.linear_model import LinearRegression
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)
from sklearn.model_selection import (
    train_test_split,
    cross_val_score
)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeRegressor


# =========================================================
# Ensure stdout handles unicode if possible
# =========================================================

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


# =========================================================
# TRAIN AND EVALUATE
# =========================================================

def train_and_evaluate():

    # =====================================================
    # Project paths
    # =====================================================

    current_dir = os.path.dirname(
        os.path.abspath(__file__)
    )

    project_root = os.path.abspath(
        os.path.join(current_dir, "..")
    )

    data_path = os.path.join(
        project_root,
        "data",
        "estateiq_pune_clean.csv"
    )

    # =====================================================
    # Load dataset
    # =====================================================

    df = pd.read_csv(data_path)

    print(
        f"Loaded dataset with {len(df)} records."
    )

    # =====================================================
    # Feature columns and target
    # =====================================================

    features = [
        "site_location",
        "area_type",
        "total_sqft",
        "bhk",
        "bath",
        "balcony"
    ]

    target = "price"

    X = df[features]
    y = df[target]

    # =====================================================
    # Train-test split
    # =====================================================

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )

    # =====================================================
    # Preprocessor
    # =====================================================

    categorical_features = [
        "site_location",
        "area_type"
    ]

    preprocessor_cv = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(
                    handle_unknown="ignore"
                ),
                categorical_features
            )
        ],
        remainder="passthrough"
    )

    # =====================================================
    # Models to compare
    # =====================================================

    models = {
        "Linear Regression": LinearRegression(),

        "Decision Tree": DecisionTreeRegressor(
            max_depth=8,
            random_state=42
        ),

        "Random Forest": RandomForestRegressor(
            n_estimators=150,
            max_depth=12,
            random_state=42
        ),

        "Gradient Boosting": GradientBoostingRegressor(
            n_estimators=200,
            learning_rate=0.05,
            max_depth=5,
            random_state=42
        )
    }

    # =====================================================
    # Variables for model comparison
    # =====================================================

    results = {}

    best_model_name = None
    best_r2 = -float("inf")
    best_pipeline = None

    # =====================================================
    # Compare all models
    # =====================================================

    for name, model in models.items():

        pipeline = Pipeline(
            steps=[
                (
                    "preprocessor",
                    preprocessor_cv
                ),
                (
                    "regressor",
                    model
                )
            ]
        )

        # -------------------------------------------------
        # Train model
        # -------------------------------------------------

        pipeline.fit(
            X_train,
            y_train
        )

        # -------------------------------------------------
        # Predictions
        # -------------------------------------------------

        y_pred = pipeline.predict(
            X_test
        )

        # -------------------------------------------------
        # Evaluation metrics
        # -------------------------------------------------

        mae = float(
            mean_absolute_error(
                y_test,
                y_pred
            )
        )

        rmse = float(
            np.sqrt(
                mean_squared_error(
                    y_test,
                    y_pred
                )
            )
        )

        r2 = float(
            r2_score(
                y_test,
                y_pred
            )
        )

        # -------------------------------------------------
        # Store results
        # -------------------------------------------------

        results[name] = {
            "MAE": round(mae, 4),
            "RMSE": round(rmse, 4),
            "R2_Score": round(r2, 4)
        }

        # -------------------------------------------------
        # Print model results
        # -------------------------------------------------

        print(
            f"Model: {name} -> "
            f"MAE: INR {mae:.2f}L | "
            f"RMSE: INR {rmse:.2f}L | "
            f"R^2: {r2:.4f}"
        )

        # -------------------------------------------------
        # Select best model based on R²
        # -------------------------------------------------

        if r2 > best_r2:
            best_r2 = r2
            best_model_name = name
            best_pipeline = pipeline

    # =====================================================
    # Best model
    # =====================================================

    print(
        f"\nBest Model Selected: "
        f"{best_model_name} "
        f"with R^2 = {best_r2:.4f}"
    )

    # =====================================================
    # 5-fold cross-validation
    # =====================================================

    cv_scores = cross_val_score(
        best_pipeline,
        X,
        y,
        cv=5,
        scoring="r2"
    )

    print(
        f"5-Fold CV R^2: "
        f"{cv_scores.mean():.4f} ± "
        f"{cv_scores.std():.4f}"
    )

    # =====================================================
    # Residual analysis
    # =====================================================

    best_predictions = best_pipeline.predict(
        X_test
    )

    residuals = y_test - best_predictions

    print(
        "\nResidual Analysis"
    )

    print(
        f"Mean Residual: "
        f"{residuals.mean():.4f} L"
    )

    print(
        f"Minimum Residual: "
        f"{residuals.min():.4f} L"
    )

    print(
        f"Maximum Residual: "
        f"{residuals.max():.4f} L"
    )

    # =====================================================
    # Empirical 90% prediction error interval
    # =====================================================

    lower_error = float(
        residuals.quantile(0.05)
    )

    upper_error = float(
        residuals.quantile(0.95)
    )

    test_coverage = float(
        (
            (residuals >= lower_error)
            &
            (residuals <= upper_error)
        ).mean()
    )

    prediction_interval = {
        "method": "Empirical residual interval",
        "coverage_target": 0.90,
        "lower_error": round(
            lower_error,
            2
        ),
        "upper_error": round(
            upper_error,
            2
        ),
        "test_coverage": round(
            test_coverage,
            4
        )
    }

    print(
        "\nPrediction Interval"
    )

    print(
        f"Lower Error (5th percentile): "
        f"{lower_error:.2f} L"
    )

    print(
        f"Upper Error (95th percentile): "
        f"{upper_error:.2f} L"
    )

    print(
        f"Test Coverage: "
        f"{test_coverage * 100:.2f}%"
    )

    # =====================================================
    # Save best complete pipeline
    # =====================================================

    model_save_path = os.path.join(
        current_dir,
        "estateiq_price_model.joblib"
    )

    joblib.dump(
        best_pipeline,
        model_save_path
    )

    print(
        f"\nSaved best model to "
        f"{model_save_path}"
    )

    # =====================================================
    # Save metrics JSON
    # =====================================================

    metrics_data = {
        "best_model": best_model_name,

        "best_r2": round(
            best_r2,
            4
        ),

        "comparison": results,

        "training_samples": len(
            X_train
        ),

        "test_samples": len(
            X_test
        ),

        "features": features,

        "cross_validation": {
            "folds": 5,

            "mean_r2": round(
                float(
                    cv_scores.mean()
                ),
                4
            ),

            "std_r2": round(
                float(
                    cv_scores.std()
                ),
                4
            )
        },

        "prediction_interval": prediction_interval
    }

    # =====================================================
    # Save metrics file
    # =====================================================

    metrics_path = os.path.join(
        current_dir,
        "estateiq_model_metrics.json"
    )

    with open(
        metrics_path,
        "w",
        encoding="utf-8"
    ) as f:

        json.dump(
            metrics_data,
            f,
            indent=2
        )

    print(
        f"Saved metrics summary to "
        f"{metrics_path}"
    )


# =========================================================
# MAIN
# =========================================================

if __name__ == "__main__":
    train_and_evaluate()