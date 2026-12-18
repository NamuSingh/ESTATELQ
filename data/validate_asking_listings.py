
import pandas as pd
import numpy as np
import sys
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")

df = pd.read_csv(FILE)
errors = []

required = [
    "listing_id", "source", "source_url", "collected_at",
    "locality", "property_type", "bhk",
    "carpet_area_sqft", "builtup_area_sqft",
    "asking_price_inr", "price_per_sqft",
    "listing_status", "verification_status",
    "price_per_sqft_basis"
]

# 1. Required columns
for col in required:
    if col not in df.columns:
        errors.append(f"Missing column: {col}")

if not errors:

    # 1A. Required text fields
    text_columns = [
        "listing_id",
        "source",
        "source_url",
        "collected_at",
        "locality",
        "property_type",
        "listing_status",
    ]

    for col in text_columns:
        values = df[col].fillna("").astype(str).str.strip()

        if values.eq("").any():
            errors.append(f"Missing or empty values: {col}")

    # 1B. Date validation
    dates = pd.to_datetime(
        df["collected_at"],
        format="%Y-%m-%d",
        errors="coerce"
    )

    if dates.isna().any():
        errors.append("Invalid collection dates. Expected YYYY-MM-DD.")

    # 1C. Source URL validation
    urls = df["source_url"].fillna("").astype(str).str.strip()

    invalid_urls = ~urls.str.match(
        r"^https?://[^\s]+$",
        case=False
    )

    if invalid_urls.any():
        errors.append("Invalid source URLs. Expected HTTP or HTTPS URLs.")


    # 2. Listing ID checks
    ids = df["listing_id"].fillna("").astype(str).str.strip()

    if ids.eq("").any() or ids.duplicated().any():
        errors.append("Missing or duplicate listing IDs")

    # 3. Verification status
    valid_statuses = {"pending", "verified", "rejected"}

    if df["verification_status"].isna().any():
        errors.append("Missing verification status")

    invalid = set(
        df["verification_status"].dropna()
    ) - valid_statuses

    if invalid:
        errors.append(f"Invalid verification statuses: {invalid}")

    # 4. Numeric validation
    numeric_cols = [
        "bhk", "carpet_area_sqft",
        "builtup_area_sqft", "asking_price_inr",
        "price_per_sqft"
    ]

    for col in numeric_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")

        if (
            df[col].isna().any()
            or not np.isfinite(df[col]).all()
            or (df[col] <= 0).any()
        ):
            errors.append(f"Invalid numeric values: {col}")

    # 5. BHK must be a positive integer
    if df["bhk"].notna().all():
        if (df["bhk"] % 1 != 0).any():
            errors.append("BHK must contain whole numbers")

    # 6. Area validation
    if (
        df["carpet_area_sqft"].notna().all()
        and df["builtup_area_sqft"].notna().all()
    ):
        if (
            df["builtup_area_sqft"]
            < df["carpet_area_sqft"]
        ).any():
            errors.append(
                "Built-up area cannot be smaller than carpet area"
            )

    # 7. Price calculation basis
    valid_bases = {"carpet_area", "builtup_area"}

    if df["price_per_sqft_basis"].isna().any():
        errors.append("Missing price calculation basis")

    invalid_bases = (
        set(df["price_per_sqft_basis"].dropna())
        - valid_bases
    )

    if invalid_bases:
        errors.append(
            f"Invalid price calculation basis: {invalid_bases}"
        )

    # 8. Verify price per sqft using selected area
    if (
        df["price_per_sqft_basis"].isin(valid_bases).all()
        and all(df[col].notna().all() for col in [
            "asking_price_inr",
            "carpet_area_sqft",
            "builtup_area_sqft",
            "price_per_sqft"
        ])
    ):
        selected_area = df["carpet_area_sqft"].where(
            df["price_per_sqft_basis"] == "carpet_area",
            df["builtup_area_sqft"]
        )

        expected = df["asking_price_inr"] / selected_area

        mismatch = (
            df["price_per_sqft"] - expected
        ).abs() > 1

        if mismatch.any():
            errors.append(
                "Price per sqft calculation mismatch"
            )

    # 9. Verified listings need source URLs
    verified = df["verification_status"] == "verified"

    urls = df["source_url"].fillna("").astype(str).str.strip()

    if urls[verified].eq("").any():
        errors.append("Verified listing missing source URL")


print(f"Total records: {len(df)}")

if "verification_status" in df.columns:
    print(
        "Verified:",
        (df["verification_status"] == "verified").sum()
    )
    print(
        "Pending:",
        (df["verification_status"] == "pending").sum()
    )
    print(
        "Rejected:",
        (df["verification_status"] == "rejected").sum()
    )

print("Validation:", "FAILED" if errors else "PASSED")

for error in errors:
    print("ERROR:", error)

if errors:
    sys.exit(1)
