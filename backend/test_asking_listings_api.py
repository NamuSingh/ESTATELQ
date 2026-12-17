
import unittest

from fastapi.testclient import TestClient
from backend.main import app
from unittest.mock import patch


client = TestClient(app)


class TestAskingListingsAPI(unittest.TestCase):

    def test_summary_response_structure(self):
        response = client.get("/asking-listings")

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertIn("total", data)
        self.assertIn("verified_count", data)
        self.assertIn("pending_count", data)
        self.assertIn("rejected_count", data)
        self.assertIn("listings", data)

    def test_summary_counts(self):
        response = client.get("/asking-listings")

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertEqual(
            data["total"],
            data["verified_count"]
            + data["pending_count"]
            + data["rejected_count"]
        )

    def test_pagination_limit(self):
        response = client.get("/asking-listings?limit=1&offset=0")

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertLessEqual(len(data["listings"]), 1)

    def test_invalid_price_range(self):
        response = client.get(
            "/asking-listings?min_price=12000000&max_price=10000000"
        )

        self.assertEqual(response.status_code, 422)

    
    def test_summary_counts_with_multiple_listings(self):
        test_listings = []

        statuses = ["verified", "verified", "pending", "rejected"]

        for index, status in enumerate(statuses):
            test_listings.append({
                "listing_id": f"TEST-{index}",
                "source": "TestSource",
                "source_url": f"https://example.com/{index}",
                "collected_at": "2026-12-17",
                "locality": "Kharadi",
                "project_name": None,
                "property_type": "Apartment",
                "bhk": 2,
                "carpet_area_sqft": 800.0,
                "builtup_area_sqft": 1000.0,
                "asking_price_inr": 10000000.0,
                "price_per_sqft": 12500.0,
                "listing_status": "active",
                "verification_status": status,
                "price_per_sqft_basis": "carpet_area"
            })

        with patch(
            "backend.routes.asking_listings.listing_service.get_listings",
            return_value=test_listings
        ):
            response = client.get("/asking-listings")

        self.assertEqual(response.status_code, 200)

        data = response.json()

        self.assertEqual(data["total"], 4)
        self.assertEqual(data["verified_count"], 2)
        self.assertEqual(data["pending_count"], 1)
        self.assertEqual(data["rejected_count"], 1)
        self.assertEqual(len(data["listings"]), 4)

if __name__ == "__main__":
    unittest.main()
