import os
import json
import joblib
import pandas as pd
import numpy as np

class MLService:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.model_path = os.path.join(project_root, "ml", "model.joblib")
        self.metrics_path = os.path.join(project_root, "ml", "model_metrics.json")
        self.locations_path = os.path.join(project_root, "data", "locations.json")
        
        self.pipeline = None
        self.metrics = {}
        self.locations = {}
        self._load_artifacts()

    def _load_artifacts(self):
        if os.path.exists(self.model_path):
            try:
                self.pipeline = joblib.load(self.model_path)
                print("ML Model loaded successfully.")
            except Exception as e:
                print(f"Error loading model: {e}")

        if os.path.exists(self.metrics_path):
            try:
                with open(self.metrics_path, "r", encoding="utf-8") as f:
                    self.metrics = json.load(f)
            except Exception as e:
                print(f"Error loading metrics: {e}")

        if os.path.exists(self.locations_path):
            try:
                with open(self.locations_path, "r", encoding="utf-8") as f:
                    self.locations = json.load(f)
            except Exception as e:
                print(f"Error loading locations: {e}")

    def predict_price(self, location: str, total_sqft: float, bhk: int, bath: int, balcony: int) -> dict:
        if self.pipeline is None:
            self._load_artifacts()

        input_df = pd.DataFrame([{
            "location": location,
            "total_sqft": total_sqft,
            "bhk": bhk,
            "bath": bath,
            "balcony": balcony
        }])

        # Perform inference
        pred_price = float(self.pipeline.predict(input_df)[0])
        pred_price = round(max(15.0, pred_price), 2)
        
        # Price per sq.ft in INR
        price_per_sqft = round((pred_price * 100000.0) / total_sqft)

        # Standard error / confidence interval from RMSE
        rmse = self.metrics.get("comparison", {}).get("Random Forest", {}).get("RMSE", 10.0)
        margin = max(3.0, round(rmse * 0.8, 2))
        min_price = round(max(10.0, pred_price - margin), 2)
        max_price = round(pred_price + margin, 2)

        # Location historical benchmark
        loc_info = self.locations.get(location, {})
        avg_sqft = loc_info.get("avg_price_per_sqft", 8000)
        
        ratio = price_per_sqft / avg_sqft if avg_sqft else 1.0
        if ratio < 0.95:
            verdict = "Attractive Value Deal (Priced below neighborhood average)"
        elif ratio > 1.10:
            verdict = "Premium Segment Valuation (Above standard neighborhood baseline)"
        else:
            verdict = "Fair Market Valuation (Aligned with neighborhood moving average)"

        return {
            "predicted_price": pred_price,
            "currency": "Lakhs",
            "price_per_sqft": price_per_sqft,
            "price_range": {
                "min_price": min_price,
                "max_price": max_price
            },
            "confidence_score": round(self.metrics.get("best_r2", 0.95) * 100, 1),
            "location": location,
            "historical_location_avg": avg_sqft,
            "valuation_verdict": verdict,
            "model_used": self.metrics.get("best_model", "Random Forest Regressor")
        }
