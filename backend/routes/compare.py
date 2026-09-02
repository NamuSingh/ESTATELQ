import os
import json
from fastapi import APIRouter, HTTPException
from ..models.schemas import CompareRequest, CompareResponse, CompareItemMetrics

router = APIRouter(tags=["Property Comparison"])

@router.post("/compare", response_model=CompareResponse)
def compare_properties(req: CompareRequest):
    """
    Compare 2 to 4 properties side-by-side and automatically highlight the best value.
    """
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    props_path = os.path.join(base_dir, "data", "properties.json")
    
    if not os.path.exists(props_path):
        raise HTTPException(status_code=404, detail="Properties database not found.")
        
    with open(props_path, "r", encoding="utf-8") as f:
        all_props = json.load(f)

    prop_map = {p["id"]: p for p in all_props}
    matched = [prop_map[pid] for pid in req.property_ids if pid in prop_map]

    if len(matched) < 2:
        raise HTTPException(status_code=400, detail="At least 2 valid properties required for comparison.")

    # Format comparison cards
    items = []
    best_score = -1.0
    best_id = matched[0]["id"]
    best_item = matched[0]

    for p in matched:
        # Calculate 5-year estimated ROI
        total_p = p["price"] * 100000.0
        ann_rent = p["expected_monthly_rent"] * 12.0
        roi_5yr = round(((ann_rent * 5.0 + (total_p * 0.45)) / total_p) * 100.0, 1)

        metric = CompareItemMetrics(
            id=p["id"],
            name=p["name"],
            location=p["location"],
            bhk=p["bhk"],
            area=f"{p['total_sqft']} sq.ft",
            price=f"₹{p['price']} Lakhs",
            price_per_sqft=f"₹{p['price_per_sqft']}/sq.ft",
            monthly_rent=f"₹{p['expected_monthly_rent']:,}",
            rental_yield=f"{p['rental_yield']}%",
            roi_5yr=f"{roi_5yr}%",
            investment_score=p["investment_score"],
            location_score=p["location_score"],
            risk_level=p["risk_level"],
            property_type=p["property_type"],
            possession=p["possession_status"],
            amenities_count=len(p.get("amenities", [])),
            image_url=p["image_url"]
        )
        items.append(metric)

        # Composite score for best value: investment_score * 0.4 + rental_yield * 1.2 + (location_score / 10) * 0.4 - (price_per_sqft / 10000)
        composite = (p["investment_score"] * 0.4) + (p["rental_yield"] * 1.2) + (p["location_score"] * 0.04)
        if composite > best_score:
            best_score = composite
            best_id = p["id"]
            best_item = p

    best_reason = (
        f"🏆 Best Value Selection: {best_item['name']} in {best_item['location']} leads the comparison with "
        f"a stellar {best_item['investment_score']}/10 Investment Score, {best_item['rental_yield']}% rental yield, "
        f"and highly competitive entry price of ₹{best_item['price_per_sqft']}/sq.ft."
    )

    radar_data = {
        "categories": ["Investment Score", "Rental Yield (x2)", "Location Infrastructure", "Area Efficiency", "Value Ratio"],
        "series": []
    }
    for p in matched:
        radar_data["series"].append({
            "name": p["name"][:20],
            "data": [
                p["investment_score"] * 10, # to 100
                min(100, p["rental_yield"] * 20),
                p["location_score"],
                min(100, (p["total_sqft"] / p["bhk"]) / 7.0),
                min(100, max(20, 100 - (p["price_per_sqft"] / 150.0)))
            ]
        })

    return CompareResponse(
        properties=items,
        best_value_property_id=best_id,
        best_value_reason=best_reason,
        radar_comparison=radar_data
    )
