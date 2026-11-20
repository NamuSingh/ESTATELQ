import json
import os

def load_all_documents(project_root):
    data_dir = os.path.join(project_root, "data")
    properties_path = os.path.join(data_dir, "properties.json")
    locations_path = os.path.join(data_dir, "locations.json")
    
    docs = []
    
    # 1. Location Knowledge Documents
    if os.path.exists(locations_path):
        with open(locations_path, "r", encoding="utf-8") as f:
            locations = json.load(f)
            
        for loc_name, info in locations.items():
            scores = info.get("scores", {})
            infra_list = ", ".join(info.get("upcoming_infra", []))
            doc_text = (
                f"Location Profile: {loc_name}, Pune.\n"
                f"Overview: {info.get('description', '')}\n"
                f"Average Price per Sqft: INR {info.get('avg_price_per_sqft', 0)}/sq.ft.\n"
                f"Historical 5-Year CAGR: {info.get('historical_cagr_5yr', 0)}%.\n"
                f"Rental Demand Index: {info.get('rental_demand_index', 0)}/100.\n"
                f"Overall Location Intelligence Score: {info.get('overall_score', 0)}/100.\n"
                f"Score Breakdown: Education={scores.get('education', 0)}, Healthcare={scores.get('healthcare', 0)}, "
                f"Transport={scores.get('transport', 0)}, Employment={scores.get('employment', 0)}, "
                f"Retail={scores.get('retail', 0)}, Safety={scores.get('safety', 0)}, "
                f"Investment Potential={scores.get('investment_potential', 0)}.\n"
                f"Key Upcoming Infrastructure Projects: {infra_list}.\n"
                f"Geographic Coordinates: Latitude {info.get('lat')}, Longitude {info.get('lng')}."
            )
            docs.append({
                "id": f"loc_{loc_name.lower().replace(' ', '_')}",
                "title": f"Location Intelligence: {loc_name}",
                "category": "Location Profile",
                "content": doc_text,
                "metadata": {
                "location": loc_name,
                "type": "location",
                "source_type": "estateiq_location_data",
                "source_name": "ESTATELQ locations.json",
                "evidence_status": "project_dataset"
}
            })

    # 2. Real Estate Investment Guides & Financial Rules
    guides = [
        {
            "id": "guide_rental_yield",
            "title": "Understanding Gross and Net Rental Yield in Indian Real Estate",
            "category": "Investment Guide",
            "content": (
                "Rental Yield measures the annual return generated from property rental income as a percentage of property purchase price.\n"
                "Formula: Gross Rental Yield = (Annual Rental Income / Total Property Cost) * 100.\n"
                "Net Rental Yield accounts for recurring costs: Net Yield = [(Annual Rent - Maintenance - Property Tax - Vacancy Reserve) / Total Property Cost] * 100.\n"
                "In Pune and Tier-1 Indian markets:\n"
                "- IT Corridors (Hinjewadi, Wakad, Kharadi): Yields range between 4.0% to 5.2%, driven by huge software engineer tenant demand.\n"
                "- High-End Central Corridors (Koregaon Park, Kothrud, Kalyani Nagar): Yields range between 2.8% to 3.5%, but offer higher capital stability.\n"
                "A rental yield above 4% is considered strong for residential real estate."
            ),
            "metadata": {
    "type": "guide",
    "topic": "rental_yield",
    "source_type": "project_guidance",
    "source_name": "ESTATELQ Investment Knowledge Base",
    "evidence_status": "project_guidance"
}
        },
        {
            "id": "guide_buy_vs_rent",
            "title": "Buy vs Rent Decision Framework: Price-to-Rent Ratio",
            "category": "Investment Strategy",
            "content": (
                "The Buy vs Rent decision is evaluated using the Price-to-Rent Ratio (P/R Ratio):\n"
                "P/R Ratio = Property Purchase Price / Annual Rent.\n"
                "- P/R Ratio 1 to 15: Buying is significantly more favorable than renting.\n"
                "- P/R Ratio 16 to 20: Moderate balance; buying makes sense if planning to stay 5+ years.\n"
                "- P/R Ratio 21+: Renting is financially more efficient; invest the down payment difference into index funds or diversified equities.\n"
                "Key Factors to Consider: Expected tenure of stay, job mobility, tax deductions on home loan interest (Section 24b up to INR 2 Lakhs/year), and principal repayment (Section 80C up to INR 1.5 Lakhs/year)."
            ),
            "metadata": {
    "type": "guide",
    "topic": "buy_vs_rent",
    "source_type": "project_guidance",
    "source_name": "ESTATELQ Investment Knowledge Base",
    "evidence_status": "project_guidance"
}
        },
        {
            "id": "guide_taxation_real_estate",
            "title": "Indian Real Estate Tax Benefits and Stamp Duty Rules (Maharashtra)",
            "category": "Tax & Legal",
            "content": (
                "Key tax advantages for property buyers in India:\n"
                "1. Section 24(b): Deduction on Home Loan Interest up to INR 2,00,000 per annum for self-occupied properties (no cap for let-out properties under old regime rules).\n"
                "2. Section 80C: Principal repayment deduction up to INR 1,50,000 per annum within the 80C ceiling.\n"
                "3. Stamp Duty & Registration in Maharashtra: Typically 6% (5% Stamp Duty + 1% Metro Cess / LBT) + 1% Registration fee (capped at INR 30,000 for residential purchase).\n"
                "4. Long-Term Capital Gains (LTCG): Holding property for >24 months qualifies for LTCG, taxed at 12.5% without indexation (or grandfathering provisions under Finance Act 2024)."
            ),
            "metadata": {
    "type": "guide",
    "topic": "taxation",
    "source_type": "project_guidance",
    "source_name": "ESTATELQ Investment Knowledge Base",
    "evidence_status": "project_guidance"
}
        },
        {
            "id": "guide_roi_and_cagr",
            "title": "Calculating Real Estate ROI and 10-Year Future Compounding",
            "category": "Analytics",
            "content": (
                "Real estate Total Return (ROI) is composed of two streams:\n"
                "1. Capital Appreciation: Future Value = Present Value * (1 + Growth Rate)^Years.\n"
                "2. Cumulative Net Rental Income: Sum of all monthly rents minus property maintenance, property taxes, and mortgage interest.\n"
                "Total ROI % = [(Capital Gain + Cumulative Net Rent) / Initial Total Equity Invested] * 100.\n"
                "High growth corridors in West & East Pune (Baner, Wakad, Kharadi, Ravet) historically exhibit 7.5% to 9.5% annual capital appreciation due to metro expansions and IT SEZ expansions."
            ),
            "metadata": {
    "type": "guide",
    "topic": "roi",
    "source_type": "project_guidance",
    "source_name": "ESTATELQ Investment Knowledge Base",
    "evidence_status": "project_guidance"
}
        },
        {
            "id": "guide_risk_assessment",
            "title": "ESTATELQ AI Real Estate Risk Assessment Methodology",
            "category": "Risk Management",
            "content": (
                "ESTATELQ calculates property risk across 5 critical dimensions:\n"
                "1. Valuation Rationality: Is price/sq.ft within 10% of neighborhood moving average?\n"
                "2. Rental Yield Buffer: Does rental cashflow exceed 3.8% to cover interest rate shocks?\n"
                "3. Location Infrastructure Score: Proximity to operational transit (Metro, Expressway) and tech corridors.\n"
                "4. Developer Reputation & Construction Stage: Ready-to-move homes carry near zero delivery risk; under-construction homes need RERA verification.\n"
                "5. Liquidity Score: Time required to resell or rent out (highest in 2 BHK Baner/Wakad/Kharadi units)."
            ),
            "metadata": {
    "type": "guide",
    "topic": "risk",
    "source_type": "project_guidance",
    "source_name": "ESTATELQ Investment Knowledge Base",
    "evidence_status": "project_guidance"
}
        }
    ]
    docs.extend(guides)

    # 3. Top Property Highlights
    if os.path.exists(properties_path):
        with open(properties_path, "r", encoding="utf-8") as f:
            properties = json.load(f)
            
        # Add summary documentation for distinct projects
        for p in properties:
            amenities_str = ", ".join(p.get("amenities", [])[:6])
            prop_doc = (
                f"Property Listing: {p.get('name')}\n"
                f"Location: {p.get('location')}, Pune | Type: {p.get('property_type')} | Configuration: {p.get('bhk')} BHK, {p.get('bath')} Bath, {p.get('balcony')} Balcony\n"
                f"Super Built-up Area: {p.get('total_sqft')} sq.ft | Price: INR {p.get('price')} Lakhs (INR {p.get('price_per_sqft')}/sq.ft)\n"
                f"Expected Monthly Rent: INR {p.get('expected_monthly_rent')}/month | Rental Yield: {p.get('rental_yield')}%\n"
                f"Investment Score: {p.get('investment_score')}/10 | Risk Level: {p.get('risk_level')} ({p.get('risk_score')}/100)\n"
                f"Key Amenities: {amenities_str}\n"
                f"Nearby Connectivity: Metro={p.get('nearby_amenities', {}).get('metro_station_km')}km, IT Park={p.get('nearby_amenities', {}).get('it_park_km')}km, School={p.get('nearby_amenities', {}).get('top_school_km')}km\n"
                f"AI Insight Summary: {p.get('ai_insight')}"
            )
            docs.append({
                "id": f"prop_doc_{p.get('id')}",
                "title": p.get('name'),
                "category": "Property Listing",
                "content": prop_doc,
                "metadata": {
    "property_id": p.get("id"),
    "location": p.get("location"),
    "type": "property",
    "source_type": "estateiq_property_data",
    "source_name": "ESTATELQ properties.json",
    "evidence_status": "project_dataset"
}
            })

    return docs
