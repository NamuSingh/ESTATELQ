
import pandas as pd
import math
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

FILE = Path("data/raw/pune_asking_listings.csv")

REQUIRED_COLUMNS = [
    "listing_id", "source", "source_url", "collected_at",
    "locality", "project_name", "property_type", "bhk",
    "carpet_area_sqft", "builtup_area_sqft", "asking_price_inr",
    "price_per_sqft", "listing_status", "verification_status",
    "price_per_sqft_basis"
]

TEXT_FIELDS = [
    "listing_id", "source", "source_url", "collected_at",
    "locality", "property_type", "listing_status"
]


def normalize_text(value):
    if pd.isna(value):
        return ""
    return re.sub(r"\s+", " ", str(value)).strip().casefold()


def valid_http_url(value):
    try:
        parsed = urlparse(str(value).strip())
        return (
            parsed.scheme.lower() in ("http", "https")
            and bool(parsed.netloc)
            and " " not in str(value)
        )
    except ValueError:
        return False


def ingest_listing(new_listing, dry_run=False):

    if not FILE.exists():
        print("Rejected: CSV file not found.")
        return False

    df = pd.read_csv(FILE)

    # 1. Check existing CSV schema
    missing_columns = [
        col for col in REQUIRED_COLUMNS if col not in df.columns
    ]

    if missing_columns:
        print("Rejected: CSV missing columns:", missing_columns)
        return False

    # 2. Check required fields
    missing = [
    col for col in REQUIRED_COLUMNS
    if col != "project_name"
    and (col not in new_listing or pd.isna(new_listing[col]))
]

    if missing:
        print("Rejected: Missing fields:", missing)
        return False

    # 3. Check important text fields
    for field in TEXT_FIELDS:
        if not str(new_listing[field]).strip():
            print(f"Rejected: {field} cannot be empty.")
            return False

    # 4. Validate collection date
    try:
        datetime.strptime(str(new_listing["collected_at"]).strip(), "%Y-%m-%d")
    except ValueError:
        print("Rejected: Invalid collection date. Expected YYYY-MM-DD.")
        return False

    # 5. Validate source URL format
    url = str(new_listing["source_url"]).strip()

    if not valid_http_url(url):
        print("Rejected: Invalid source URL. Expected HTTP or HTTPS.")
        return False

    # 6. Check verification status
    status = normalize_text(new_listing["verification_status"])

    if status not in {"pending", "verified", "rejected"}:
        print("Rejected: Invalid verification status.")
        return False

    # 7. Check price calculation basis
    basis = normalize_text(new_listing["price_per_sqft_basis"])

    if basis not in {"carpet_area", "builtup_area"}:
        print("Rejected: Invalid price calculation basis.")
        return False

    # 8. Validate numeric values
    try:
        bhk = float(new_listing["bhk"])
        if not bhk.is_integer():
            raise ValueError("BHK must be a whole number.")
        carpet = float(new_listing["carpet_area_sqft"])
        builtup = float(new_listing["builtup_area_sqft"])
        price = float(new_listing["asking_price_inr"])
        supplied_price = float(new_listing["price_per_sqft"])

        values = [bhk, carpet, builtup, price, supplied_price]

        if not all(math.isfinite(v) for v in values):
            raise ValueError

        if (
            bhk <= 0
            or carpet <= 0
            or builtup < carpet
            or price <= 0
            or supplied_price <= 0
        ):
            raise ValueError

    except (ValueError, TypeError):
        print("Rejected: Invalid numeric values.")
        return False

    # 9. Check duplicate listing ID
    listing_id = str(new_listing["listing_id"]).strip()
    existing_ids = df["listing_id"].apply(normalize_text)

    if normalize_text(listing_id) in existing_ids.values:
        print("Rejected: Duplicate listing ID.")
        return False

    # 10. Check duplicate source URL
    existing_urls = df["source_url"].apply(normalize_text)

    if normalize_text(url) in existing_urls.values:
        print("Rejected: Duplicate source URL.")
        return False

    # 11. Validate price per sqft
    area = carpet if basis == "carpet_area" else builtup
    calculated_price = round(price / area, 2)

    if abs(supplied_price - calculated_price) > 1:
        print("Rejected: Price per sqft does not match selected area basis.")
        return False

    # 12. Normalize values
    new_listing = new_listing.copy()
    for field in ["source", "locality", "property_type", "listing_status"]:
        new_listing[field] = re.sub(
            r"\s+", " ", str(new_listing[field])
        ).strip()

    new_listing["listing_id"] = listing_id
    new_listing["source_url"] = url
    new_listing["collected_at"] = str(new_listing["collected_at"]).strip()
    new_listing["verification_status"] = status
    new_listing["price_per_sqft_basis"] = basis
    new_listing["bhk"] = int(bhk)
    new_listing["carpet_area_sqft"] = carpet
    new_listing["builtup_area_sqft"] = builtup
    new_listing["asking_price_inr"] = price
    new_listing["price_per_sqft"] = calculated_price

    # 13. Prepare new row
    new_row = pd.DataFrame([new_listing], columns=REQUIRED_COLUMNS)

    updated_df = pd.concat([df[REQUIRED_COLUMNS], new_row], ignore_index=True)

    # 14. Dry-run: validate without writing
    if dry_run:
        print("Dry run PASSED. Listing is valid.")
        print("No changes made to CSV.")
        print("Listing ID:", listing_id)
        print("Calculated price per sqft:", calculated_price)
        return True

    # 15. Save only after all checks pass
    updated_df.to_csv(FILE, index=False)

    print("Listing successfully added!")
    print("Listing ID:", listing_id)
    print("Calculated price per sqft:", calculated_price)

    return True
