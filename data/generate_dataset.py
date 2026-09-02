import json
import os
import random
import numpy as np
import pandas as pd

random.seed(42)
np.random.seed(42)

LOCATIONS_META = {
    "Baner": {
        "lat": 18.5590, "lng": 73.7868,
        "base_sqft_price": 8200, "sqft_std": 600,
        "rental_yield_base": 3.9,
        "scores": {
            "education": 90, "healthcare": 88, "transport": 84,
            "employment": 94, "retail": 91, "safety": 92, "investment_potential": 93
        },
        "description": "Prime residential corridor in West Pune adjacent to Mumbai-Pune Expressway and Hinjewadi IT Park. Known for high-street cafes, luxury high-rises, and superior infrastructure.",
        "upcoming_infra": ["Pune Metro Line 3 Extension", "High Street Commercial Corridor Phase 2", "Balewadi High Street Flyover"],
        "avg_price_per_sqft": 8450,
        "historical_cagr_5yr": 8.8,
        "rental_demand_index": 92
    },
    "Wakad": {
        "lat": 18.5987, "lng": 73.7628,
        "base_sqft_price": 7100, "sqft_std": 500,
        "rental_yield_base": 4.3,
        "scores": {
            "education": 86, "healthcare": 84, "transport": 86,
            "employment": 92, "retail": 87, "safety": 88, "investment_potential": 89
        },
        "description": "High-demand tech worker hub in PCMC with rapid capital appreciation, seamless highway connectivity, and vibrant shopping destinations like Phoenix Mall of the Millennium.",
        "upcoming_infra": ["Hinjewadi-Shivajinagar Metro Line", "Wakad-Hinjewadi Link Bridge Widening"],
        "avg_price_per_sqft": 7300,
        "historical_cagr_5yr": 8.2,
        "rental_demand_index": 95
    },
    "Hinjewadi": {
        "lat": 18.5913, "lng": 73.7389,
        "base_sqft_price": 6400, "sqft_std": 450,
        "rental_yield_base": 4.6,
        "scores": {
            "education": 80, "healthcare": 78, "transport": 82,
            "employment": 98, "retail": 82, "safety": 85, "investment_potential": 91
        },
        "description": "The Silicon Valley of Pune, home to Rajiv Gandhi Infotech Park with 400+ tech giants. Massive tenant rental pool offering the city's highest rental yields.",
        "upcoming_infra": ["Pune Metro Line 3 Hinjewadi-Civil Court Corridor", "Ring Road Phase 1"],
        "avg_price_per_sqft": 6550,
        "historical_cagr_5yr": 7.9,
        "rental_demand_index": 98
    },
    "Kharadi": {
        "lat": 18.5514, "lng": 73.9348,
        "base_sqft_price": 8600, "sqft_std": 700,
        "rental_yield_base": 4.2,
        "scores": {
            "education": 88, "healthcare": 89, "transport": 85,
            "employment": 96, "retail": 90, "safety": 90, "investment_potential": 94
        },
        "description": "East Pune's powerhouse IT corridor featuring EON Free Zone and World Trade Center. Premium township developments, international schools, and close proximity to airport.",
        "upcoming_infra": ["Ramwadi-Kharadi Metro Extension", "Riverside Road connecting Kharadi to Bund Garden"],
        "avg_price_per_sqft": 8850,
        "historical_cagr_5yr": 9.4,
        "rental_demand_index": 94
    },
    "Kothrud": {
        "lat": 18.5074, "lng": 73.8077,
        "base_sqft_price": 11500, "sqft_std": 900,
        "rental_yield_base": 3.2,
        "scores": {
            "education": 96, "healthcare": 94, "transport": 92,
            "employment": 85, "retail": 93, "safety": 96, "investment_potential": 86
        },
        "description": "Heritage cultural center of Pune with high land values, prestigious schools (MIT, Cummins), abundant green cover, and operational Vanaz Metro connectivity.",
        "upcoming_infra": ["Chandani Chowk Multilevel Flyover completion", "Paud Road Commercial Revamp"],
        "avg_price_per_sqft": 11800,
        "historical_cagr_5yr": 7.1,
        "rental_demand_index": 82
    },
    "Viman Nagar": {
        "lat": 18.5679, "lng": 73.9143,
        "base_sqft_price": 10200, "sqft_std": 800,
        "rental_yield_base": 3.8,
        "scores": {
            "education": 92, "healthcare": 91, "transport": 94,
            "employment": 90, "retail": 96, "safety": 93, "investment_potential": 88
        },
        "description": "Ultra-vibrant cosmopolitan enclave adjacent to Pune International Airport, Phoenix Marketcity, and Symbiosis Campus. Highly preferred by expats and senior executives.",
        "upcoming_infra": ["Airport Metro Feeder Line", "Ahmednagar Road Underpass"],
        "avg_price_per_sqft": 10500,
        "historical_cagr_5yr": 8.0,
        "rental_demand_index": 89
    },
    "Koregaon Park": {
        "lat": 18.5362, "lng": 73.8940,
        "base_sqft_price": 14500, "sqft_std": 1200,
        "rental_yield_base": 3.1,
        "scores": {
            "education": 94, "healthcare": 95, "transport": 90,
            "employment": 88, "retail": 98, "safety": 95, "investment_potential": 87
        },
        "description": "Pune's most elite address characterized by tree-lined avenues, luxury bungalows, fine dining, Osho Ashram, and ultra-luxury high-rises.",
        "upcoming_infra": ["Bund Garden Riverfront Development", "Koregaon Park-Yerwada Bridge Upgrade"],
        "avg_price_per_sqft": 14900,
        "historical_cagr_5yr": 6.8,
        "rental_demand_index": 85
    },
    "Hadapsar": {
        "lat": 18.5089, "lng": 73.9259,
        "base_sqft_price": 7200, "sqft_std": 550,
        "rental_yield_base": 4.1,
        "scores": {
            "education": 87, "healthcare": 86, "transport": 84,
            "employment": 93, "retail": 89, "safety": 87, "investment_potential": 88
        },
        "description": "Major commercial & residential hub hosting Magarpatta City and SP Infocity. Self-sustained ecosystem with integrated cybercities, schools, and shopping plazas.",
        "upcoming_infra": ["Hadapsar-Loni Kalbhor Metro Extension", "Solapur Highway Elevated Corridor"],
        "avg_price_per_sqft": 7400,
        "historical_cagr_5yr": 8.1,
        "rental_demand_index": 91
    },
    "Bavdhan": {
        "lat": 18.5158, "lng": 73.7707,
        "base_sqft_price": 7600, "sqft_std": 550,
        "rental_yield_base": 3.7,
        "scores": {
            "education": 89, "healthcare": 85, "transport": 83,
            "employment": 86, "retail": 84, "safety": 91, "investment_potential": 89
        },
        "description": "Scenic hill-adjacent locality bridging Kothrud and Baner/Hinjewadi. Peaceful residential haven with excellent air quality and direct access to Mumbai-Bangalore Highway.",
        "upcoming_infra": ["Bavdhan-Kothrud Tunnel Project", "Pashan-NDA Road Beautification"],
        "avg_price_per_sqft": 7800,
        "historical_cagr_5yr": 8.5,
        "rental_demand_index": 84
    },
    "Aundh": {
        "lat": 18.5626, "lng": 73.8087,
        "base_sqft_price": 10800, "sqft_std": 800,
        "rental_yield_base": 3.4,
        "scores": {
            "education": 95, "healthcare": 93, "transport": 91,
            "employment": 89, "retail": 94, "safety": 94, "investment_potential": 85
        },
        "description": "Established upscale suburb with top-tier social infrastructure, close proximity to Pune University, and seamless connectivity to Central Pune and West IT parks.",
        "upcoming_infra": ["Pune University Multilevel Grade Separator", "Aundh Smart City Corridor"],
        "avg_price_per_sqft": 11100,
        "historical_cagr_5yr": 7.3,
        "rental_demand_index": 86
    },
    "Balewadi": {
        "lat": 18.5756, "lng": 73.7712,
        "base_sqft_price": 8700, "sqft_std": 650,
        "rental_yield_base": 4.0,
        "scores": {
            "education": 91, "healthcare": 87, "transport": 88,
            "employment": 91, "retail": 93, "safety": 91, "investment_potential": 93
        },
        "description": "Famous for the Balewadi High Street entertainment district and Shiv Chhatrapati Sports Complex. Rapidly emerging as the preferred premium address for young tech entrepreneurs.",
        "upcoming_infra": ["Metro Line 3 Balewadi Station", "Smart Street Pedestrian Plaza"],
        "avg_price_per_sqft": 8900,
        "historical_cagr_5yr": 9.1,
        "rental_demand_index": 93
    },
    "Ravet": {
        "lat": 18.6538, "lng": 73.7483,
        "base_sqft_price": 5800, "sqft_std": 400,
        "rental_yield_base": 4.4,
        "scores": {
            "education": 84, "healthcare": 80, "transport": 89,
            "employment": 87, "retail": 80, "safety": 88, "investment_potential": 92
        },
        "description": "Gateway to Mumbai-Pune Expressway offering high-growth affordable luxury. Massive infrastructure expansion making it a prime target for early-stage real estate investors.",
        "upcoming_infra": ["BRTS Dedicated Corridor", "Bhakti Shakti to Mukai Chowk Elevated Flyover"],
        "avg_price_per_sqft": 5950,
        "historical_cagr_5yr": 9.6,
        "rental_demand_index": 90
    }
}

PROPERTY_NAMES = [
    "Godrej Horizon Reserve", "Kolte Patil Life Republic", "VTP Skylights", "Panchshil Towers",
    "Amanora Gateway Towers", "Rohan Viti", "Pride World City", "Kasturi The Balmoral",
    "Gera Planet of Joy", "Kumar Privie", "Nyati Elysia", "Rohan Tarang",
    "Vascon Windermere", "Marvel Canvas", "Paranjape Blue Ridge", "Bramha Suncity",
    "Lodha Belmondo", "Sobha Nesara", "Shapoorji Pallonji Sensorium", "Majestique Landmarks",
    "Kalpataru Serenity", "Pharande Spaces Woodsville", "Supreme Estia", "Runwal The Central Park",
    "Kohinoor Courtyard One", "Kundan Espacio", "Mantra 24 West", "Goel Ganga Florentina",
    "Tej Elevia", "Vilas Javdekar Yashwin", "Arch Vista", "Greenfield Meadows",
    "Skyline Azure", "Elysian Woods", "Emerald Greens", "The Grand Residency",
    "Urban Serenity", "Imperial Heights", "Aura Solis", "Zenith Park"
]

PROPERTY_IMAGES = [
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80"
]

AMENITIES_POOL = [
    "Clubhouse", "Swimming Pool", "EV Charging", "Gymnasium", "24/7 Security",
    "Jogging Track", "Co-working Space", "Power Backup", "Rooftop Garden",
    "Tennis Court", "Children Play Area", "Smart Home Automation", "Squash Court",
    "Spa & Sauna", "Indoor Games", "Mini Theatre"
]

def generate_properties(count=350):
    properties = []
    locations = list(LOCATIONS_META.keys())
    
    for i in range(count):
        prop_id = f"prop-{100 + i + 1}"
        loc = random.choice(locations)
        meta = LOCATIONS_META[loc]
        
        # BHK distribution: 1 BHK (15%), 2 BHK (45%), 3 BHK (30%), 4 BHK (8%), 5 BHK (2%)
        bhk_choice = random.choices([1, 2, 3, 4, 5], weights=[15, 45, 30, 8, 2])[0]
        
        if bhk_choice == 1:
            sqft = int(random.uniform(480, 680))
            bath = 1
            balcony = random.choice([0, 1])
            prop_type = random.choice(["Apartment", "Studio"])
        elif bhk_choice == 2:
            sqft = int(random.uniform(780, 1250))
            bath = random.choice([2, 2, 2, 1])
            balcony = random.choice([1, 2])
            prop_type = "Apartment"
        elif bhk_choice == 3:
            sqft = int(random.uniform(1300, 1950))
            bath = random.choice([3, 3, 2])
            balcony = random.choice([2, 3])
            prop_type = random.choice(["Apartment", "Apartment", "Gated Community Row House"])
        elif bhk_choice == 4:
            sqft = int(random.uniform(2100, 3400))
            bath = random.choice([4, 4, 3])
            balcony = random.choice([2, 3])
            prop_type = random.choice(["Apartment", "Luxury Villa", "Penthouse"])
        else: # 5 BHK
            sqft = int(random.uniform(3600, 5200))
            bath = 5
            balcony = 3
            prop_type = random.choice(["Luxury Villa", "Penthouse"])
            
        # Pricing calculation with realistic location coefficient and noise
        rate_per_sqft = max(4500, int(np.random.normal(meta["base_sqft_price"], meta["sqft_std"])))
        if prop_type == "Penthouse":
            rate_per_sqft = int(rate_per_sqft * 1.25)
        elif prop_type == "Luxury Villa":
            rate_per_sqft = int(rate_per_sqft * 1.35)
            
        total_price_inr = sqft * rate_per_sqft
        price_lakhs = round(total_price_inr / 100000.0, 2)
        price_per_sqft = round(total_price_inr / sqft)
        
        # Monthly rent & yield
        yield_rate = max(2.5, min(6.0, round(np.random.normal(meta["rental_yield_base"], 0.4), 2)))
        monthly_rent = int((total_price_inr * (yield_rate / 100.0)) / 12.0)
        # Round rent to nearest 500
        monthly_rent = round(monthly_rent / 500) * 500
        
        # Jitter coordinates around neighborhood center (within ~1.5km)
        lat_jitter = np.random.normal(0, 0.007)
        lng_jitter = np.random.normal(0, 0.007)
        lat = round(meta["lat"] + lat_jitter, 5)
        lng = round(meta["lng"] + lng_jitter, 5)
        
        # Scores
        loc_scores = meta["scores"]
        overall_loc_score = round(sum(loc_scores.values()) / len(loc_scores), 1)
        
        # Investment Score (10-point scale)
        # Higher yield, better location score, lower price relative to location avg -> higher score
        price_ratio = price_per_sqft / meta["avg_price_per_sqft"]
        inv_score = 6.5 + (yield_rate - 3.0) * 0.8 + (overall_loc_score / 100.0) * 2.0 - (price_ratio - 1.0) * 1.5
        inv_score = round(max(6.0, min(9.8, inv_score)), 1)
        
        # Risk assessment
        if inv_score >= 8.5 and price_ratio <= 1.05 and overall_loc_score >= 87:
            risk_level = "Low Risk"
            risk_score = random.randint(15, 30)
            risk_expl = f"Strong rental demand ({yield_rate}% yield) and prime location infrastructure in {loc} indicate high capital stability with low downside risk."
        elif inv_score >= 7.5 or price_ratio <= 1.15:
            risk_level = "Medium Risk"
            risk_score = random.randint(35, 55)
            risk_expl = f"Balanced profile with moderate cashflow ({yield_rate}% yield). Sensitive to macro interest rate shifts but supported by ongoing infrastructure."
        else:
            risk_level = "High Risk"
            risk_score = random.randint(60, 85)
            risk_expl = f"Priced at a premium ({price_ratio:.2f}x location average) relative to its current rental yield ({yield_rate}%). Long-term holding period recommended."

        # Select random amenities
        amenities = random.sample(AMENITIES_POOL, k=random.randint(6, 12))
        
        # Name construction
        base_name = random.choice(PROPERTY_NAMES)
        name = f"{base_name} - {bhk_choice} BHK in {loc}"
        
        possession = random.choices(["Ready to Move", "Under Construction", "New Launch"], weights=[55, 35, 10])[0]
        age = 0 if possession != "Ready to Move" else random.randint(1, 7)
        floor = random.randint(1, 20)
        total_floors = floor + random.randint(2, 10)
        facing = random.choice(["East", "North-East", "North", "West"])
        
        nearby_amenities = {
            "metro_station_km": round(random.uniform(0.4, 3.8), 1),
            "it_park_km": round(random.uniform(0.6, 5.2), 1),
            "top_school_km": round(random.uniform(0.3, 2.5), 1),
            "hospital_km": round(random.uniform(0.5, 3.0), 1),
            "shopping_mall_km": round(random.uniform(0.8, 4.0), 1)
        }
        
        ai_insight = (
            f"🏆 AI Insight: This {bhk_choice} BHK in {loc} is priced at ₹{price_per_sqft}/sq.ft "
            f"({'below' if price_ratio < 1.0 else 'in line with'} the neighborhood average of ₹{meta['avg_price_per_sqft']}). "
            f"With a projected rental yield of {yield_rate}% and 5-year historical CAGR of {meta['historical_cagr_5yr']}%, "
            f"it delivers an exceptional {inv_score}/10 Investment Score."
        )

        property_item = {
            "id": prop_id,
            "name": name,
            "title": f"Modern {bhk_choice} BHK {prop_type}",
            "location": loc,
            "total_sqft": sqft,
            "bhk": bhk_choice,
            "bath": bath,
            "balcony": balcony,
            "price": price_lakhs,
            "price_per_sqft": price_per_sqft,
            "property_type": prop_type,
            "expected_monthly_rent": monthly_rent,
            "rental_yield": yield_rate,
            "investment_score": inv_score,
            "risk_level": risk_level,
            "risk_score": risk_score,
            "risk_explanation": risk_expl,
            "location_score": overall_loc_score,
            "latitude": lat,
            "longitude": lng,
            "amenities": amenities,
            "image_url": random.choice(PROPERTY_IMAGES),
            "possession_status": possession,
            "age_years": age,
            "floor": floor,
            "total_floors": total_floors,
            "facing": facing,
            "nearby_amenities": nearby_amenities,
            "ai_insight": ai_insight
        }
        properties.append(property_item)
        
    return properties

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(base_dir, exist_ok=True)
    
    properties = generate_properties(350)
    
    # Save CSV
    df = pd.DataFrame(properties)
    csv_path = os.path.join(base_dir, "properties.csv")
    
    # Flatten amenities and nearby for CSV storage
    df_csv = df.copy()
    df_csv["amenities"] = df_csv["amenities"].apply(lambda x: ";".join(x))
    df_csv["nearby_amenities"] = df_csv["nearby_amenities"].apply(lambda x: json.dumps(x))
    df_csv.to_csv(csv_path, index=False)
    print(f"Saved {len(properties)} properties to {csv_path}")
    
    # Save JSON
    json_path = os.path.join(base_dir, "properties.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(properties, f, indent=2)
    print(f"Saved JSON properties to {json_path}")
    
    # Save Locations metadata
    loc_path = os.path.join(base_dir, "locations.json")
    
    # Format locations with computed overall score
    locations_data = {}
    for loc_name, data in LOCATIONS_META.items():
        scores = data["scores"]
        overall = round(sum(scores.values()) / len(scores), 1)
        locations_data[loc_name] = {
            "name": loc_name,
            "overall_score": overall,
            **data
        }
        
    with open(loc_path, "w", encoding="utf-8") as f:
        json.dump(locations_data, f, indent=2)
    print(f"Saved {len(locations_data)} location intelligence profiles to {loc_path}")

if __name__ == "__main__":
    main()
