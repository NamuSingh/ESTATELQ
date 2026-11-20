import os
import json

import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler


class RecommendationService:

    def __init__(self, project_root: str):
        self.project_root = project_root
        self.properties_path = os.path.join(
            project_root,
            "data",
            "properties.json"
        )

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

        # Reload properties if they are not already loaded
        if not self.properties:
            self._load_properties()

        if not self.properties:
            return []

        df = pd.DataFrame(self.properties)

        # ---------------------------------------------------------
        # 1. INITIAL CANDIDATE FILTERING
        # ---------------------------------------------------------

        candidates = df.copy()

        # Filter by selected locations
        if preferred_locations:
            candidates = candidates[
                candidates["location"].isin(preferred_locations)
            ]

        # Filter by minimum budget
        if budget_min is not None:
            candidates = candidates[
                candidates["price"] >= budget_min
            ]

        # Filter by maximum budget
        if budget_max is not None:
            candidates = candidates[
                candidates["price"] <= budget_max
            ]

        # Filter by minimum area
        if min_area is not None:
            candidates = candidates[
                candidates["total_sqft"] >= min_area
            ]

        # Filter by property type
        if property_type and property_type != "All":
            candidates = candidates[
                candidates["property_type"] == property_type
            ]

        # No suitable properties
        if candidates.empty:
            return []

        # ---------------------------------------------------------
        # 2. BUILD FEATURE VECTORS
        # ---------------------------------------------------------

        feature_cols = [
            "price",
            "total_sqft",
            "bhk",
            "rental_yield",
            "investment_score",
            "location_score"
        ]

        scaler = MinMaxScaler()

        normalized_features = scaler.fit_transform(
            candidates[feature_cols]
        )

        # ---------------------------------------------------------
        # 3. BUILD USER PREFERENCE VECTOR
        # ---------------------------------------------------------

        if budget_max:
            target_budget = (
                budget_max + (budget_min or 0)
            ) / 2.0
        else:
            target_budget = float(df["price"].median())

        if min_area:
            target_sqft = float(min_area)
        elif bhk:
            target_sqft = float(bhk * 550.0)
        else:
            target_sqft = 1000.0

        target_bhk = float(bhk) if bhk else 2.0

        # Investment-purpose preferences
        if investment_purpose == "Rental Investment":
            target_yield = 5.0
            target_inv_score = 9.5
            target_loc_score = 90.0

        elif investment_purpose == "Capital Growth":
            target_yield = 4.0
            target_inv_score = 9.2
            target_loc_score = 95.0

        else:
            # Self-living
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

        # ---------------------------------------------------------
        # 4. CALCULATE ACTUAL COSINE SIMILARITY
        # ---------------------------------------------------------

        raw_similarities = cosine_similarity(
            normalized_features,
            normalized_user
        ).flatten()

        # Keep actual cosine similarity separately
        candidates["similarity_score"] = raw_similarities

        # ---------------------------------------------------------
        # 5. LOCATION PREFERENCE BOOST
        # ---------------------------------------------------------

        if preferred_locations:
            loc_boost = candidates["location"].apply(
                lambda location: (
                    0.15
                    if location in preferred_locations
                    else 0.0
                )
            ).values
        else:
            loc_boost = 0.0

        # ---------------------------------------------------------
        # 6. FINAL RECOMMENDATION SCORE
        # ---------------------------------------------------------

        # This score is used for ranking.
        # It may be greater than 1 because it includes
        # the location preference boost.
        candidates["recommendation_score"] = (
            candidates["similarity_score"] + loc_boost
        )

        # ---------------------------------------------------------
        # 7. LOCATION-DIVERSE RANKING
        # ---------------------------------------------------------

        if preferred_locations:

            ranked = []

            # First, select the best property from
            # each selected location.
            for location in preferred_locations:

                location_candidates = candidates[
                candidates["location"] == location
            ].sort_values(
        by="recommendation_score",
        ascending=False
)

                if not location_candidates.empty:
                    ranked.append(
                        location_candidates.iloc[0]
                    )

            # Get the indexes already selected
            selected_indices = [
                row.name for row in ranked
            ]

            # Fill remaining recommendation slots
            # using highest recommendation score.
            remaining = candidates[
                ~candidates.index.isin(selected_indices)
            ].sort_values(
                by="recommendation_score",
                ascending=False
            )

            ranked.extend(
                [
                    row
                    for _, row in remaining.iterrows()
                ]
            )

            # Keep only requested number of recommendations
            ranked = pd.DataFrame(ranked).head(top_n)

        else:

            # If user did not select specific locations,
            # simply return highest recommendation scores.
            ranked = candidates.sort_values(
                by="recommendation_score",
                ascending=False
            ).head(top_n)

        # ---------------------------------------------------------
        # 8. BUILD FINAL RESPONSE
        # ---------------------------------------------------------

        results = []

        for _, row in ranked.iterrows():

            prop_dict = row.to_dict()

            # -----------------------------------------------------
            # ACTUAL SIMILARITY SCORE
            # -----------------------------------------------------

            similarity = float(
                round(
                    prop_dict.get("similarity_score", 0.0),
                    4
                )
            )

            # -----------------------------------------------------
            # FINAL RECOMMENDATION SCORE
            # -----------------------------------------------------

            recommendation_score = float(
                round(
                    prop_dict.get("recommendation_score", 0.0),
                    4
                )
            )

            # -----------------------------------------------------
            # RECOMMENDATION REASONS
            # -----------------------------------------------------

            reasons = []

            # Location match
            if (
                preferred_locations
                and prop_dict["location"]
                in preferred_locations
            ):
                reasons.append(
                    f"prime {prop_dict['location']} location match"
                )

            # BHK match
            if (
                bhk
                and prop_dict["bhk"] == bhk
            ):
                reasons.append(
                    f"exact {bhk} BHK layout "
                    f"({prop_dict['total_sqft']} sq.ft)"
                )

            # Budget match
            if (
                budget_max
                and prop_dict["price"] <= budget_max
            ):
                reasons.append(
                    f"well within your ₹{budget_max}L budget "
                    f"(priced at ₹{prop_dict['price']}L)"
                )

            # Investment purpose
            if investment_purpose == "Rental Investment":

                reasons.append(
                    f"high rental yield of "
                    f"{prop_dict['rental_yield']}% "
                    f"(₹{prop_dict['expected_monthly_rent']:,}/mo)"
                )

            elif investment_purpose == "Capital Growth":

                reasons.append(
                    f"robust "
                    f"{prop_dict['investment_score']}/10 "
                    f"investment score and appreciation corridor"
                )

            else:

                reasons.append(
                    f"high living quality & "
                    f"{prop_dict['location_score']}/100 "
                    f"neighborhood infrastructure score"
                )

            # -----------------------------------------------------
            # BUILD EXPLANATION
            # -----------------------------------------------------

            reason_str = (
                "Recommended because of its "
                + ", ".join(reasons)
                + "."
            )

            # -----------------------------------------------------
            # ADD SCORES AND REASON TO RESPONSE
            # -----------------------------------------------------

            prop_dict["similarity_score"] = similarity
            prop_dict["recommendation_score"] = recommendation_score
            prop_dict["recommendation_reason"] = reason_str

            # Remove only the old internal field if present
            prop_dict.pop("sim_score", None)

            results.append(prop_dict)

        return results