from typing import List

from fastapi import APIRouter, HTTPException, Depends

from ..models.schemas import LocationItem


router = APIRouter(tags=["Location Intelligence"])


def get_location_service():
    from ..main import loc_service
    return loc_service


@router.get("/locations", response_model=List[LocationItem])
def get_all_locations(
    loc_service=Depends(get_location_service)
):
    """
    Get all detailed location intelligence profiles.
    """
    return loc_service.get_all_locations()


@router.get("/locations/supported", response_model=List[str])
def get_supported_locations(
    loc_service=Depends(get_location_service)
):
    """
    Get all locations supported by the ML prediction dataset.
    """
    return loc_service.get_supported_location_names()


@router.get("/locations/{location_name}", response_model=LocationItem)
def get_location_detail(
    location_name: str,
    loc_service=Depends(get_location_service)
):
    """
    Get detailed location intelligence for a specific neighborhood.
    """

    loc = loc_service.get_location_by_name(location_name)

    if not loc:
        raise HTTPException(
            status_code=404,
            detail=f"Location {location_name} not found."
        )

    return loc