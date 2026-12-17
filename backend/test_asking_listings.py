
import os
import unittest
import tempfile
import pandas as pd

from backend.services.asking_listing_service import AskingListingService


class TestAskingListingService(unittest.TestCase):

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()

        raw_dir = os.path.join(self.temp_dir.name, "data", "raw")
        os.makedirs(raw_dir)

        self.csv_path = os.path.join(
            raw_dir,
            "pune_asking_listings.csv"
        )

        df = pd.DataFrame([
            {
                "listing_id": "TEST-001",
                "source": "Housing.com",
                "source_url": "https://example.com/1",
                "collected_at": "2026-12-16",
                "locality": "Kharadi",
                "project_name": None,
                "property_type": "Apartment",
                "bhk": 2,
                "carpet_area_sqft": 812,
                "builtup_area_sqft": 1136,
                "asking_price_inr": 11000000,
                "price_per_sqft": 13546.80,
                "listing_status": "active",
                "verification_status": "verified",
                "price_per_sqft_basis": "carpet_area"
            },
            {
                "listing_id": "TEST-002",
                "source": "Housing.com",
                "source_url": "https://example.com/2",
                "collected_at": "2026-12-16",
                "locality": "Wakad",
                "project_name": "Demo Society",
                "property_type": "Apartment",
                "bhk": 3,
                "carpet_area_sqft": 1000,
                "builtup_area_sqft": 1300,
                "asking_price_inr": 15000000,
                "price_per_sqft": 15000,
                "listing_status": "active",
                "verification_status": "pending",
                "price_per_sqft_basis": "carpet_area"
            }
        ])

        df.to_csv(self.csv_path, index=False)

        self.service = AskingListingService(self.temp_dir.name)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_get_all_listings(self):
        self.assertEqual(len(self.service.get_listings()), 2)

    def test_locality_filter(self):
        result = self.service.get_listings(locality="Kharadi")
        self.assertEqual(len(result), 1)

    def test_verification_filter(self):
        result = self.service.get_listings(
            verification_status="verified"
        )
        self.assertEqual(len(result), 1)

    def test_min_price_filter(self):
        result = self.service.get_listings(min_price=12000000)
        self.assertEqual(len(result), 1)

    def test_max_price_filter(self):
        result = self.service.get_listings(max_price=12000000)
        self.assertEqual(len(result), 1)

    def test_bhk_filter(self):
        result = self.service.get_listings(bhk=2)
        self.assertEqual(len(result), 1)

    def test_property_type_filter(self):
        result = self.service.get_listings(
            property_type="Apartment"
        )
        self.assertEqual(len(result), 2)

    def test_missing_project_name(self):
        result = self.service.get_listings(locality="Kharadi")
        self.assertIsNone(result[0]["project_name"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
