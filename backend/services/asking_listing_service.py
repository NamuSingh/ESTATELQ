
import os
import pandas as pd


class AskingListingService:
    def __init__(self, base_dir: str):
        self.csv_path = os.path.join(
            base_dir,
            "data",
            "raw",
            "pune_asking_listings.csv"
        )

    def get_listings(
        self,
        locality=None,
        verification_status=None,
        min_price=None,
        max_price=None,
        bhk=None,
        property_type=None
    ):
        if not os.path.exists(self.csv_path):
            return []

        df = pd.read_csv(self.csv_path)

        if locality and locality.lower() != "all":
            df = df[
                df["locality"].astype(str).str.lower()
                == locality.lower()
            ]

        if verification_status:
            df = df[
                df["verification_status"].astype(str).str.lower()
                == verification_status.lower()
            ]

        if min_price is not None:
            df = df[df["asking_price_inr"] >= min_price]

        if max_price is not None:
            df = df[df["asking_price_inr"] <= max_price]

        if bhk is not None:
            df = df[df["bhk"] == bhk]

        if property_type and property_type.lower() != "all":
            df = df[
                df["property_type"].astype(str).str.lower()
                == property_type.lower()
            ]

        df = df.astype(object).where(pd.notna(df), None)

        return df.to_dict(orient="records")
