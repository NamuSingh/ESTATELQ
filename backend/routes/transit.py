
from fastapi import APIRouter, Depends, HTTPException, Query


router = APIRouter(
    prefix="/transit",
    tags=["Public Transit"]
)


def get_transit_service():
    from ..main import transit_service
    return transit_service


# -----------------------------------------------
# GTFS STATUS
# -----------------------------------------------

@router.get("/status")
def get_transit_status(
    transit_service=Depends(get_transit_service)
):
    """
    Check whether PMPML GTFS data loaded successfully.
    """
    if transit_service is None:
        raise HTTPException(
            status_code=503,
            detail="Transit service is not initialized."
        )

    return transit_service.get_status()

# -----------------------------------------------
# NEARBY BUS STOPS
# -----------------------------------------------

@router.get("/stops/nearby")
def get_nearby_bus_stops(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    limit: int = Query(10, ge=1, le=50),
    transit_service=Depends(get_transit_service)
):
    """
    Find nearby PMPML bus stops using GPS coordinates.
    """
    if transit_service is None:
        raise HTTPException(
            status_code=503,
            detail="Transit service is not initialized."
        )

    stops = transit_service.get_nearest_stops(
        latitude=latitude,
        longitude=longitude,
        limit=limit
    )

    return {
        "count": len(stops),
        "stops": stops
    }
# -----------------------------------------------
# PROPERTY TRANSIT CONNECTIVITY
# -----------------------------------------------

@router.get("/property-connectivity")
def get_property_transit_connectivity(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    transit_service=Depends(get_transit_service)
):
    """
    Analyze PMPML bus connectivity near a property.
    """

    if transit_service is None:
        raise HTTPException(
            status_code=503,
            detail="Transit service is not initialized."
        )

    return transit_service.get_property_transit_summary(
        latitude=latitude,
        longitude=longitude
    )


# -----------------------------------------------
# BUS ROUTE DETAILS
# -----------------------------------------------

@router.get("/routes/{route_id}")
def get_bus_route_details(
    route_id: str,
    transit_service=Depends(get_transit_service)
):
    """
    Get PMPML route information, stops, trips and route shapes.
    """
    if transit_service is None:
        raise HTTPException(
            status_code=503,
            detail="Transit service is not initialized."
        )

    route_details = transit_service.get_route_details(route_id)

    if route_details is None:
        raise HTTPException(
            status_code=404,
            detail=f"Bus route '{route_id}' not found."
        )

    return route_details


# -----------------------------------------------
# BUS JOURNEY SEARCH (COORDINATES)
# -----------------------------------------------

@router.get("/journeys/search")
def search_bus_journeys(
    origin_lat: float = Query(..., ge=-90, le=90),
    origin_lon: float = Query(..., ge=-180, le=180),
    destination_lat: float = Query(..., ge=-90, le=90),
    destination_lon: float = Query(..., ge=-180, le=180),
    max_stop_distance_km: float = Query(1.5, ge=0.1, le=10),
    limit: int = Query(10, ge=1, le=50),
    transit_service=Depends(get_transit_service)
):
    """
    Find direct PMPML bus journeys between two geographic locations.
    """

    if transit_service is None:
        raise HTTPException(
            status_code=503,
            detail="Transit service is not initialized."
        )

    journeys = transit_service.find_journeys_by_coordinates(
        origin_lat=origin_lat,
        origin_lon=origin_lon,
        destination_lat=destination_lat,
        destination_lon=destination_lon,
        max_stop_distance_km=max_stop_distance_km,
        limit=limit
    )

    return {
        "origin": {
            "latitude": origin_lat,
            "longitude": origin_lon
        },
        "destination": {
            "latitude": destination_lat,
            "longitude": destination_lon
        },
        "count": len(journeys),
        "journeys": journeys
    }
