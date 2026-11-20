
import os
import json
import joblib
import pandas as pd
import numpy as np


class MLService:
    def __init__(self, project_root: str):
        self.project_root = project_root

        # Existing model
        self.model_path = os.path.join(
            project_root,
            "ml",
            "estateiq_price_model_7_features.joblib"
        )

        # Existing Random Forest log model
        self.rf_log_model_path = os.path.join(
            project_root,
            "ml",
            "estatelq_rf_log_model.pkl"
        )
        self.rf_log_model = None
        self.rf_log_features = []

        # New Gradient Boosting log model
        self.gb_log_model_path = os.path.join(
            project_root,
            "ml",
            "estatelq_gradient_boosting_log_model.pkl"
        )
        self.gb_log_model = None

        # Existing metrics and data
        self.metrics_path = os.path.join(
            project_root,
            "ml",
            "estateiq_model_metrics_7_features.json"
        )

        self.locations_path = os.path.join(
            project_root,
            "data",
            "locations.json"
        )

        self.benchmarks_path = os.path.join(
            project_root,
            "data",
            "location_benchmarks.json"
        )

        self.locations = {}
        self.benchmarks = {}
        self.pipeline = None
        self.metrics = {}

        self._load_artifacts()

    def _load_artifacts(self):

        # Load existing price prediction model
        if os.path.exists(self.model_path):
            try:
                self.pipeline = joblib.load(self.model_path)
                print("ML Model loaded successfully.")
            except Exception as e:
                print(f"Error loading model: {e}")

        # Load existing Random Forest log model
        if os.path.exists(self.rf_log_model_path):
            try:
                saved_data = joblib.load(self.rf_log_model_path)

                self.rf_log_model = saved_data["model"]
                self.rf_log_features = saved_data["features"]

                print("Log-Target Random Forest loaded successfully.")

            except Exception as e:
                print(f"Error loading Random Forest model: {e}")

        # Load new Gradient Boosting log model
        if os.path.exists(self.gb_log_model_path):
            try:
                self.gb_log_model = joblib.load(
                    self.gb_log_model_path
                )

                print(
                    "Log-Target Gradient Boosting model loaded successfully."
                )

            except Exception as e:
                print(
                    f"Error loading Gradient Boosting model: {e}"
                )

        # Load existing metrics
        if os.path.exists(self.metrics_path):
            try:
                with open(
                    self.metrics_path,
                    "r",
                    encoding="utf-8"
                ) as f:
                    self.metrics = json.load(f)

            except Exception as e:
                print(f"Error loading metrics: {e}")

        # Load locations
        if os.path.exists(self.locations_path):
            try:
                with open(
                    self.locations_path,
                    "r",
                    encoding="utf-8"
                ) as f:
                    self.locations = json.load(f)

            except Exception as e:
                print(f"Error loading locations: {e}")

        # Load location benchmarks
        if os.path.exists(self.benchmarks_path):
            try:
                with open(
                    self.benchmarks_path,
                    "r",
                    encoding="utf-8"
                ) as f:
                    self.benchmarks = json.load(f)

                print("Location benchmarks loaded successfully.")

            except Exception as e:
                print(
                    f"Error loading location benchmarks: {e}"
                )

    def predict_price(
        self,
        location: str,
        area_type: str,
        availability: str,
        total_sqft: float,
        bhk: int,
        bath: int,
        balcony: int
    ) -> dict:

        if self.pipeline is None:
            self._load_artifacts()

        input_df = pd.DataFrame([{
            "site_location": location,
            "area_type": area_type,
            "total_sqft": total_sqft,
            "bhk": bhk,
            "bath": bath,
            "balcony": balcony,
            "availability": availability
        }])

        # Perform inference
        pred_price = float(
            self.pipeline.predict(input_df)[0]
        )

        pred_price = round(
            max(15.0, pred_price),
            2
        )

        # Price per sq.ft in INR
        price_per_sqft = round(
            (pred_price * 100000.0) / total_sqft
        )

        interval = self.metrics.get(
            "prediction_interval",
            {}
        )

        lower_error = float(interval["lower_error"])
        upper_error = float(interval["upper_error"])

        min_price = round(
            max(0.0, pred_price + lower_error),
            2
        )

        max_price = round(
            max(min_price, pred_price + upper_error),
            2
        )

        # Location historical benchmark
        benchmark_info = self.benchmarks.get(
            location,
            {}
        )

        avg_sqft = benchmark_info.get(
            "avg_price_per_sqft"
        )

        if avg_sqft:
            ratio = price_per_sqft / avg_sqft
        else:
            ratio = 1.0

        if ratio < 0.95:
            verdict = (
                "Attractive Value Deal "
                "(Priced below neighborhood average)"
            )
        elif ratio > 1.10:
            verdict = (
                "Premium Segment Valuation "
                "(Above standard neighborhood baseline)"
            )
        else:
            verdict = (
                "Fair Market Valuation "
                "(Aligned with neighborhood moving average)"
            )

        return {
            "predicted_price": pred_price,
            "currency": "Lakhs",
            "price_per_sqft": price_per_sqft,
            "price_range": {
                "min_price": min_price,
                "max_price": max_price
            },
            "model_r2": round(
                self.metrics.get(
                    "test_metrics",
                    {}
                ).get("R2_Score", 0.0),
                4
            ),
            "location": location,
            "historical_location_avg": avg_sqft,
            "valuation_verdict": verdict,
            "model_used": "Gradient Boosting Regressor"
        }

    def predict_price_rf_log(
        self,
        location: str,
        area_type: str,
        total_sqft: float,
        bhk: int,
        bath: int,
        balcony: int
    ) -> dict:

        if self.rf_log_model is None:
            self._load_artifacts()

        if self.rf_log_model is None:
            raise RuntimeError(
                "Log-Target Random Forest model is not loaded."
            )

        input_df = pd.DataFrame([{
            "area_type": area_type,
            "site_location": location,
            "total_sqft": total_sqft,
            "bhk": bhk,
            "bath": bath,
            "balcony": balcony
        }])

        input_encoded = pd.get_dummies(input_df)

        input_encoded = input_encoded.reindex(
            columns=self.rf_log_features,
            fill_value=0
        )

        log_price = float(
            self.rf_log_model.predict(input_encoded)[0]
        )

        pred_price = round(
            max(0.0, float(np.expm1(log_price))),
            2
        )

        price_per_sqft = round(
            (pred_price * 100000.0) / total_sqft
        ) if total_sqft > 0 else 0

        benchmark_info = self.benchmarks.get(
            location,
            {}
        )

        avg_sqft = benchmark_info.get(
            "avg_price_per_sqft"
        )

        if avg_sqft:
            ratio = price_per_sqft / avg_sqft
        else:
            ratio = 1.0

        if ratio < 0.95:
            verdict = (
                "Attractive Value Deal "
                "(Priced below neighborhood average)"
            )
        elif ratio > 1.10:
            verdict = (
                "Premium Segment Valuation "
                "(Above standard neighborhood baseline)"
            )
        else:
            verdict = (
                "Fair Market Valuation "
                "(Aligned with neighborhood moving average)"
            )

        return {
            "predicted_price": pred_price,
            "currency": "Lakhs",
            "price_per_sqft": price_per_sqft,
            "price_range": {
                "min_price": pred_price,
                "max_price": pred_price
            },
            "model_r2": 0.5945,
            "location": location,
            "historical_location_avg": avg_sqft,
            "valuation_verdict": verdict,
            "model_used": "Log-Target Random Forest (Experimental)"
        }

    def predict_price_gb_log(
        self,
        location: str,
        area_type: str,
        total_sqft: float,
        bhk: int,
        bath: int,
        balcony: int
    ) -> dict:

        if self.gb_log_model is None:
            self._load_artifacts()

        if self.gb_log_model is None:
            raise RuntimeError(
                "Log-Target Gradient Boosting model is not loaded."
            )

        # The new model was trained using these six features
        input_df = pd.DataFrame([{
            "area_type": area_type,
            "total_sqft": total_sqft,
            "bath": bath,
            "balcony": balcony,
            "site_location": location,
            "bhk": bhk
        }])

        # Predict in log-transformed target space
        log_price = float(
            self.gb_log_model.predict(input_df)[0]
        )

        # Convert log prediction back to price in lakhs
        pred_price = round(
            max(0.0, float(np.expm1(log_price))),
            2
        )

        # Price per sq.ft in INR
        price_per_sqft = round(
            (pred_price * 100000.0) / total_sqft
        ) if total_sqft > 0 else 0

        # Location historical benchmark
        benchmark_info = self.benchmarks.get(
            location,
            {}
        )

        avg_sqft = benchmark_info.get(
            "avg_price_per_sqft"
        )

        if avg_sqft:
            ratio = price_per_sqft / avg_sqft
        else:
            ratio = 1.0

        if ratio < 0.95:
            verdict = (
                "Attractive Value Deal "
                "(Priced below neighborhood average)"
            )
        elif ratio > 1.10:
            verdict = (
                "Premium Segment Valuation "
                "(Above standard neighborhood baseline)"
            )
        else:
            verdict = (
                "Fair Market Valuation "
                "(Aligned with neighborhood moving average)"
            )

        return {
            "predicted_price": pred_price,
            "currency": "Lakhs",
            "price_per_sqft": price_per_sqft,
            "price_range": {
                "min_price": pred_price,
                "max_price": pred_price
            },
            "model_r2": 0.6173,
            "location": location,
            "historical_location_avg": avg_sqft,
            "valuation_verdict": verdict,
            "model_used": (
                "Log-Target Gradient Boosting Regressor"
            )
        }
