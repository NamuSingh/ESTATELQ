import sys
import os

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from fastapi.testclient import TestClient
from backend.main import app

def run_tests():
    print("[TEST] Running ESTATELQ Backend Verification Tests...")
    
    with TestClient(app) as client:
        # 1. Health check
        res = client.get("/")
        assert res.status_code == 200, f"Root failed: {res.text}"
        print("[PASS] GET /: Healthy")

        # 2. Predict Price
        predict_payload = {
            "location": "Baner",
            "total_sqft": 1200,
            "bhk": 2,
            "bath": 2,
            "balcony": 1
        }
        res = client.post("/predict", json=predict_payload)
        assert res.status_code == 200, f"Predict failed: {res.text}"
        pred_data = res.json()
        print(f"[PASS] POST /predict: Predicted INR {pred_data['predicted_price']} {pred_data['currency']} (INR {pred_data['price_per_sqft']}/sq.ft)")

        # 3. Recommend
        rec_payload = {
            "budget_min": 60,
            "budget_max": 100,
            "preferred_locations": ["Baner", "Wakad"],
            "bhk": 2,
            "investment_purpose": "Rental Investment",
            "top_n": 3
        }
        res = client.post("/recommend", json=rec_payload)
        assert res.status_code == 200, f"Recommend failed: {res.text}"
        rec_data = res.json()
        print(f"[PASS] POST /recommend: Returned {rec_data['total_recommended']} recommendations")

        # 4. Investment Analysis
        inv_payload = {
            "property_price": 85.0,
            "monthly_rent": 28000,
            "down_payment_percent": 20,
            "loan_interest_rate": 8.5,
            "loan_tenure_years": 20,
            "holding_period_years": 5,
            "expected_appreciation_rate": 8.0
        }
        res = client.post("/investment-analysis", json=inv_payload)
        assert res.status_code == 200, f"Investment analysis failed: {res.text}"
        inv_data = res.json()
        print(f"[PASS] POST /investment-analysis: Yield={inv_data['gross_rental_yield_percent']}%, 5-Yr ROI={inv_data['estimated_roi_percent']}%, Risk={inv_data['investment_risk_level']}")

        # 5. Future Price
        fp_payload = {
            "current_price": 85.0,
            "annual_growth_rate": 8.5,
            "years_list": [1, 3, 5, 10]
        }
        res = client.post("/future-price", json=fp_payload)
        assert res.status_code == 200, f"Future price failed: {res.text}"
        fp_data = res.json()
        print(f"[PASS] POST /future-price: 5-Yr Est=INR {fp_data['moderate_5yr']}L, 10-Yr Est=INR {fp_data['predictions'][-1]['future_value']}L")

        # 6. Compare
        props_res = client.get("/properties?limit=3")
        props_list = props_res.json()
        prop_ids = [p["id"] for p in props_list[:3]]
        compare_res = client.post("/compare", json={"property_ids": prop_ids})
        assert compare_res.status_code == 200, f"Compare failed: {compare_res.text}"
        comp_data = compare_res.json()
        print(f"[PASS] POST /compare: Best Value Property is '{comp_data['best_value_property_id']}'")

        # 7. Locations
        locs_res = client.get("/locations")
        assert locs_res.status_code == 200, f"Locations failed: {locs_res.text}"
        print(f"[PASS] GET /locations: Found {len(locs_res.json())} location intelligence profiles")

        # 8. Market Stats
        stats_res = client.get("/market-stats")
        assert stats_res.status_code == 200, f"Stats failed: {stats_res.text}"
        stats_data = stats_res.json()
        print(f"[PASS] GET /market-stats: Avg Price=INR {stats_data['avg_property_price_lakhs']}L, Best Loc={stats_data['best_investment_location']}")

        # 9. RAG Chat
        chat_payload = {
            "message": "Which location has highest rental yield in Pune?",
            "history": []
        }
        chat_res = client.post("/chat", json=chat_payload)
        assert chat_res.status_code == 200, f"Chat failed: {chat_res.text}"
        chat_data = chat_res.json()
        print(f"[PASS] POST /chat: RAG Answer returned with {len(chat_data['citations'])} citations from source '{chat_data['source']}'")

    print("\n[SUCCESS] ALL BACKEND TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
