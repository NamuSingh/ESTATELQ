
import os
from typing import List, Optional

from fastapi import APIRouter, Query, HTTPException

from ..models.schemas import AskingListingItem, AskingListingsResponse
from ..services.asking_listing_service import AskingListingService


router = APIRouter(tags=["Source-backed Asking Listings"])

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.dirname(os.path.abspath(__file__))
    )
)

listing_service = AskingListingService(BASE_DIR)
SUPPORTED_PUNE_LOCALITIES = [
    "Aundh",
    "Baner",
    "Balewadi",
    "Bavdhan",
    "Hadapsar",
    "Hinjewadi",
    "Kharadi",
    "Kothrud",
    "Magarpatta",
    "Pimple Saudagar",
    "Viman Nagar",
    "Wakad",
]


@router.get("/asking-listings/localities")
def get_supported_localities():
    return {
        "total": len(SUPPORTED_PUNE_LOCALITIES),
        "localities": SUPPORTED_PUNE_LOCALITIES
    }

@router.get(
    "/asking-listings",
    response_model=AskingListingsResponse
)
def get_asking_listings(
    locality: Optional[str] = Query(None),
    verification_status: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    bhk: Optional[int] = Query(None, ge=1, le=10),
    property_type: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0)
):
    listings = listing_service.get_listings(
        locality=locality,
        verification_status=verification_status,
        min_price=min_price,
        max_price=max_price,
        bhk=bhk,
        property_type=property_type
    )

    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise HTTPException(
                status_code=422,
                detail="min_price cannot be greater than max_price"
        )

    total = len(listings)

    verified_count = sum(
        1 for item in listings
        if item["verification_status"] == "verified"
    )

    pending_count = sum(
        1 for item in listings
        if item["verification_status"] == "pending"
    )

    rejected_count = sum(
        1 for item in listings
        if item["verification_status"] == "rejected"
    )

    paginated_listings = listings[offset:offset + limit]

    return {
        "total": total,
        "verified_count": verified_count,
        "pending_count": pending_count,
        "rejected_count": rejected_count,
        "listings": paginated_listings
}
