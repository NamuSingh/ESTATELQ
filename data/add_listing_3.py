import sys

sys.path.insert(0, "data")

from ingest_listing import ingest_listing

listing = {
    "listing_id": "HSG-21224490",
    "source": "Housing.com",
    "source_url": "https://housing.com/in/buy/resale/page/21224490-2-bhk-apartment-in-baner-for-rs-8700000",
    "collected_at": "2026-12-18",
    "locality": "Baner",
    "project_name": "Aditya Green Zone",
    "property_type": "Apartment",
    "bhk": 2,
    "carpet_area_sqft": 750,
    "builtup_area_sqft": 950,
    "asking_price_inr": 8700000,
    "price_per_sqft": 11600,
    "listing_status": "active",
    "verification_status": "pending",
    "price_per_sqft_basis": "carpet_area"
}

ingest_listing(listing)