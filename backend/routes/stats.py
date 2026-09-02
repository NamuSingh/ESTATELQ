import os
import json
from fastapi import APIRouter

router = APIRouter(tags=["Market Statistics"])

@router.get("/market-stats")
def get_market_overview_stats():
    """
    Get aggregated market stats, best investment location, average price/sqft, and trend charts.
    """
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    props_path = os.path.join(base_dir, "data", "properties.json")
    locs_path = os.path.join(base_dir, "data", "locations.json")
    
    properties = []
    locations = {}
    
    if os.path.exists(props_path):
        with open(props_path, "r", encoding="utf-8") as f:
            properties = json.load(f)
            
    if os.path.exists(locs_path):
        with open(locs_path, "r", encoding="utf-8") as f:
            locations = json.load(f)

    total_props = len(properties)
    if total_props == 0:
        return {}

    prices = [p["price"] for p in properties]
    sqft_prices = [p["price_per_sqft"] for p in properties]
    yields = [p["rental_yield"] for p in properties]
    
    avg_price = round(sum(prices) / total_props, 2)
    avg_price_sqft = round(sum(sqft_prices) / total_props)
    avg_yield = round(sum(yields) / total_props, 2)
    
    # Best location by overall score
    best_loc = max(locations.values(), key=lambda l: l.get("overall_score", 0)) if locations else {"name": "Baner", "overall_score": 93}
    
    # Highest rental yield location
    highest_yield_loc = max(locations.values(), key=lambda l: l.get("rental_yield_base", 0)) if locations else {"name": "Hinjewadi", "rental_yield_base": 4.6}

    # Location distribution for charts
    loc_summary = []
    for loc_name, data in locations.items():
        loc_props = [p for p in properties if p.get("location") == loc_name]
        if loc_props:
            loc_avg_sqft = round(sum(p["price_per_sqft"] for p in loc_props) / len(loc_props))
            loc_avg_yield = round(sum(p["rental_yield"] for p in loc_props) / len(loc_props), 2)
            loc_avg_score = round(sum(p["investment_score"] for p in loc_props) / len(loc_props), 1)
        else:
            loc_avg_sqft = data.get("avg_price_per_sqft", 8000)
            loc_avg_yield = data.get("rental_yield_base", 3.8)
            loc_avg_score = 8.5
            
        loc_summary.append({
            "location": loc_name,
            "avg_price_per_sqft": loc_avg_sqft,
            "avg_rental_yield": loc_avg_yield,
            "avg_investment_score": loc_avg_score,
            "overall_location_score": data.get("overall_score", 85),
            "historical_cagr_5yr": data.get("historical_cagr_5yr", 8.0),
            "total_listings": len(loc_props)
        })

    # Sort by overall score
    loc_summary.sort(key=lambda x: x["overall_location_score"], reverse=True)

    # Price range distribution (e.g. <50L, 50-80L, 80-120L, 120-200L, >200L)
    price_brackets = [
        {"bracket": "< ₹50L", "count": len([p for p in properties if p['price'] < 50])},
        {"bracket": "₹50L - ₹80L", "count": len([p for p in properties if 50 <= p['price'] < 80])},
        {"bracket": "₹80L - ₹120L", "count": len([p for p in properties if 80 <= p['price'] < 120])},
        {"bracket": "₹120L - ₹200L", "count": len([p for p in properties if 120 <= p['price'] < 200])},
        {"bracket": "> ₹200L", "count": len([p for p in properties if p['price'] >= 200])}
    ]

    # BHK Distribution
    bhk_distribution = [
        {"bhk": "1 BHK", "count": len([p for p in properties if p['bhk'] == 1])},
        {"bhk": "2 BHK", "count": len([p for p in properties if p['bhk'] == 2])},
        {"bhk": "3 BHK", "count": len([p for p in properties if p['bhk'] == 3])},
        {"bhk": "4 BHK+", "count": len([p for p in properties if p['bhk'] >= 4])}
    ]

    return {
        "total_properties": total_props,
        "avg_property_price_lakhs": avg_price,
        "avg_price_per_sqft": avg_price_sqft,
        "avg_rental_yield": avg_yield,
        "best_investment_location": best_loc.get("name"),
        "best_investment_score": best_loc.get("overall_score"),
        "highest_yield_location": highest_yield_loc.get("name"),
        "highest_yield_percent": highest_yield_loc.get("rental_yield_base"),
        "location_summary": loc_summary,
        "price_brackets": price_brackets,
        "bhk_distribution": bhk_distribution
    }
