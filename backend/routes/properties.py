import os
import json
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from ..models.schemas import PropertyItem

router = APIRouter(tags=["Properties"])

def load_properties_data():
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    props_path = os.path.join(base_dir, "data", "properties.json")
    if os.path.exists(props_path):
        with open(props_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

@router.get("/properties", response_model=List[PropertyItem])
def get_properties(
    location: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    bhk: Optional[int] = Query(None),
    property_type: Optional[str] = Query(None),
    min_area: Optional[int] = Query(None),
    max_area: Optional[int] = Query(None),
    min_investment_score: Optional[float] = Query(None),
    risk_level: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("recommended"), # "price_asc", "price_desc", "score_desc", "yield_desc", "area_desc"
    limit: int = Query(50, ge=1, le=350)
):
    """
    Search and filter properties across Pune prime corridors.
    """
    all_props = load_properties_data()
    filtered = all_props

    if location and location != "All":
        filtered = [p for p in filtered if p.get("location", "").lower() == location.lower()]
    if min_price is not None:
        filtered = [p for p in filtered if p.get("price", 0) >= min_price]
    if max_price is not None:
        filtered = [p for p in filtered if p.get("price", 0) <= max_price]
    if bhk is not None and bhk > 0:
        filtered = [p for p in filtered if p.get("bhk") == bhk]
    if property_type and property_type != "All":
        filtered = [p for p in filtered if p.get("property_type", "").lower() == property_type.lower()]
    if min_area is not None:
        filtered = [p for p in filtered if p.get("total_sqft", 0) >= min_area]
    if max_area is not None:
        filtered = [p for p in filtered if p.get("total_sqft", 0) <= max_area]
    if min_investment_score is not None:
        filtered = [p for p in filtered if p.get("investment_score", 0) >= min_investment_score]
    if risk_level and risk_level != "All":
        filtered = [p for p in filtered if p.get("risk_level", "").lower() == risk_level.lower()]

    # Sorting
    if sort_by == "price_asc":
        filtered.sort(key=lambda x: x.get("price", 0))
    elif sort_by == "price_desc":
        filtered.sort(key=lambda x: x.get("price", 0), reverse=True)
    elif sort_by == "score_desc":
        filtered.sort(key=lambda x: x.get("investment_score", 0), reverse=True)
    elif sort_by == "yield_desc":
        filtered.sort(key=lambda x: x.get("rental_yield", 0), reverse=True)
    elif sort_by == "area_desc":
        filtered.sort(key=lambda x: x.get("total_sqft", 0), reverse=True)
    else: # recommended / default
        filtered.sort(key=lambda x: (x.get("investment_score", 0) * 1.5 + x.get("rental_yield", 0)), reverse=True)

    return filtered[:limit]

@router.get("/properties/{property_id}", response_model=PropertyItem)
def get_property_by_id(property_id: str):
    """
    Get detailed property information by ID.
    """
    all_props = load_properties_data()
    for p in all_props:
        if p.get("id") == property_id:
            return p
    raise HTTPException(status_code=404, detail=f"Property {property_id} not found.")
