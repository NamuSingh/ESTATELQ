import os
import json
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler

class RecommendationService:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.properties_path = os.path.join(project_root, "data", "properties.json")
        self.properties = []
        self._load_properties()

    def _load_properties(self):
        if os.path.exists(self.properties_path):
            with open(self.properties_path, "r", encoding="utf-8") as f:
                self.properties = json.load(f)

    def recommend(
        self,
        budget_min: float = None,
        budget_max: float = None,
        preferred_locations: list = None,
        bhk: int = None,
        property_type: str = None,
        investment_purpose: str = "Rental Investment",
        min_area: float = None,
        top_n: int = 6
    ) -> list:
        if not self.properties:
            self._load_properties()

        if not self.properties:
            return []

        df = pd.DataFrame(self.properties)

        # Initial broad candidate filter (soft filtering to avoid empty sets)
        candidates = df.copy()
        
        if budget_min is not None:
            candidates = candidates[candidates["price"] >= budget_min * 0.85]
        if budget_max is not None:
            candidates = candidates[candidates["price"] <= budget_max * 1.20]
        if min_area is not None:
            candidates = candidates[candidates["total_sqft"] >= min_area * 0.8]
        if property_type and property_type != "All":
            pt_match = candidates[candidates["property_type"] == property_type]
            if len(pt_match) >= top_n:
                candidates = pt_match

        if len(candidates) < 3:
            candidates = df.copy()

        # Build feature vectors for cosine similarity
        feature_cols = ["price", "total_sqft", "bhk", "rental_yield", "investment_score", "location_score"]
        scaler = MinMaxScaler()
        normalized_features = scaler.fit_transform(candidates[feature_cols])

        # Target user vector
        target_budget = (budget_max + (budget_min or 0)) / 2.0 if budget_max else float(df["price"].median())
        target_sqft = float(min_area) if min_area else (1000.0 if not bhk else float(bhk * 550.0))
        target_bhk = float(bhk) if bhk else 2.0
        
        if investment_purpose == "Rental Investment":
            target_yield = 5.0
            target_inv_score = 9.5
            target_loc_score = 90.0
        elif investment_purpose == "Capital Growth":
            target_yield = 4.0
            target_inv_score = 9.2
            target_loc_score = 95.0
        else: # Self-living
            target_yield = 3.5
            target_inv_score = 8.5
            target_loc_score = 96.0

        user_df = pd.DataFrame([{
            "price": target_budget,
            "total_sqft": target_sqft,
            "bhk": target_bhk,
            "rental_yield": target_yield,
            "investment_score": target_inv_score,
            "location_score": target_loc_score
        }])
        normalized_user = scaler.transform(user_df)

        # Calculate cosine similarity
        similarities = cosine_similarity(normalized_features, normalized_user).flatten()

        # Location preference boost
        if preferred_locations:
            loc_boost = candidates["location"].apply(lambda l: 0.15 if l in preferred_locations else 0.0).values
            similarities += loc_boost

        candidates["sim_score"] = similarities
        ranked = candidates.sort_values(by="sim_score", ascending=False).head(top_n)

        results = []
        for _, row in ranked.iterrows():
            prop_dict = row.to_dict()
            sim = float(round(min(0.99, max(0.65, prop_dict.get("sim_score", 0.85))), 2))
            
            # Generate custom reasoning based on user criteria
            reasons = []
            if preferred_locations and prop_dict["location"] in preferred_locations:
                reasons.append(f"prime {prop_dict['location']} location match")
            if bhk and prop_dict["bhk"] == bhk:
                reasons.append(f"exact {bhk} BHK layout ({prop_dict['total_sqft']} sq.ft)")
            if budget_max and prop_dict["price"] <= budget_max:
                reasons.append(f"well within your ₹{budget_max}L budget (priced at ₹{prop_dict['price']}L)")
            
            if investment_purpose == "Rental Investment":
                reasons.append(f"high rental yield of {prop_dict['rental_yield']}% (₹{prop_dict['expected_monthly_rent']:,}/mo)")
            elif investment_purpose == "Capital Growth":
                reasons.append(f"robust {prop_dict['investment_score']}/10 investment score and appreciation corridor")
            else:
                reasons.append(f"high living quality & {prop_dict['location_score']}/100 neighborhood infrastructure score")

            reason_str = f"Recommended because of its {', '.join(reasons)}."

            prop_dict["similarity_score"] = sim
            prop_dict["recommendation_reason"] = reason_str
            prop_dict.pop("sim_score", None)
            
            results.append(prop_dict)

        return results
