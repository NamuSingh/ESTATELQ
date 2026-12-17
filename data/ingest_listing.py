
import pandas as pd
import math
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")

REQUIRED_COLUMNS = [
    "listing_id",
    "source",
    "source_url",
    "collected_at",
    "locality",
    "project_name",
    "property_type",
    "bhk",
    "carpet_area_sqft",
    "builtup_area_sqft",
    "asking_price_inr",
    "price_per_sqft",
    "listing_status",
    "verification_status",
    "price_per_sqft_basis"
]


def ingest_listing(new_listing):

    if not FILE.exists():
        print("Rejected: CSV file not found.")
        return

    df = pd.read_csv(FILE)

    # 1. Check required fields
    missing = [
        col for col in REQUIRED_COLUMNS
        if col not in new_listing or pd.isna(new_listing[col])
    ]

    if missing:
        print("Rejected: Missing fields:", missing)
        return

    # 2. Check important text fields
    for field in [
        "listing_id",
        "source",
        "source_url",
        "locality",
        "property_type",
        "listing_status"
    ]:
        if not str(new_listing[field]).strip():
            print(f"Rejected: {field} cannot be empty.")
            return

    # 3. Check verification status
    if new_listing["verification_status"] not in [
        "pending", "verified", "rejected"
    ]:
        print("Rejected: Invalid verification status.")
        return

    # 4. Check price calculation basis
    basis = new_listing["price_per_sqft_basis"]

    if basis not in ["carpet_area", "builtup_area"]:
        print("Rejected: Invalid price calculation basis.")
        return

    # 5. Check numeric values
    try:
        bhk = float(new_listing["bhk"])
        carpet = float(new_listing["carpet_area_sqft"])
        builtup = float(new_listing["builtup_area_sqft"])
        price = float(new_listing["asking_price_inr"])

        values = [bhk, carpet, builtup, price]

        if not all(math.isfinite(v) for v in values):
            raise ValueError

        if (
            bhk <= 0
            or not bhk.is_integer()
            or carpet <= 0
            or builtup < carpet
            or price <= 0
        ):
            print("Rejected: Invalid BHK, area or asking price.")
            return

    except (ValueError, TypeError):
        print("Rejected: Numeric fields contain invalid values.")
        return

    # 6. Check duplicate listing ID
    listing_id = str(new_listing["listing_id"]).strip()

    if listing_id in df["listing_id"].astype(str).str.strip().values:
        print("Rejected: Duplicate listing ID.")
        return

    # 7. Check duplicate source URL
    url = str(new_listing["source_url"]).strip()

    if url in df["source_url"].fillna("").astype(str).str.strip().values:
        print("Rejected: Duplicate source URL.")
        return

    # 8. Verified listings must have a source URL
    if new_listing["verification_status"] == "verified" and not url:
        print("Rejected: Verified listing requires a source URL.")
        return

    # 9. Validate price per sqft
    area = carpet if basis == "carpet_area" else builtup
    calculated_price = round(price / area, 2)

    try:
        supplied_price = float(new_listing["price_per_sqft"])

        if (
            not math.isfinite(supplied_price)
            or abs(supplied_price - calculated_price) > 1
        ):
            print(
                "Rejected: Price per sqft does not match "
                "the selected area basis."
            )
            return

    except (ValueError, TypeError):
        print("Rejected: Invalid price per sqft.")
        return

    # 10. Normalize values
    new_listing = new_listing.copy()

    new_listing["listing_id"] = listing_id
    new_listing["source_url"] = url
    new_listing["bhk"] = int(bhk)
    new_listing["carpet_area_sqft"] = carpet
    new_listing["builtup_area_sqft"] = builtup
    new_listing["asking_price_inr"] = price
    new_listing["price_per_sqft"] = calculated_price

    # 11. Append without overwriting existing listings
    new_row = pd.DataFrame(
        [new_listing],
        columns=REQUIRED_COLUMNS
    )

    if df.empty:
        updated_df = new_row.copy()
    else:
        updated_df = pd.concat(
            [df, new_row],
            ignore_index=True
        )

    updated_df.to_csv(FILE, index=False)

    print("Listing successfully added!")
    print("Listing ID:", listing_id)
    print("Calculated price per sqft:", calculated_price)
