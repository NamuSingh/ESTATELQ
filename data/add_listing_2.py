
import sys

sys.path.insert(0, "data")

from ingest_listing import ingest_listing

listing = {
    "listing_id": "HSG-21206635",
    "source": "Housing.com",
    "source_url": "https://housing.com/in/buy/resale/page/21206635-2-bhk-apartment-in-kharadi-for-rs-8500000",
    "collected_at": "2026-12-17",
    "locality": "Kharadi",
    "project_name": "Gulmohar Goldcoast",
    "property_type": "Apartment",
    "bhk": 2,
    "carpet_area_sqft": 818,
    "builtup_area_sqft": 1084,
    "asking_price_inr": 8500000,
    "price_per_sqft": 10391.20,
    "listing_status": "active",
    "verification_status": "pending",
    "price_per_sqft_basis": "carpet_area"
}

ingest_listing(listing)
