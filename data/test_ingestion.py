
import pandas as pd
import unittest
from pathlib import Path
import ingest_listing as ingestion


class TestListingIngestion(unittest.TestCase):

    def setUp(self):
        self.test_file = Path("data/raw/ingestion_test.csv")
        ingestion.FILE = self.test_file

        pd.DataFrame(
            columns=ingestion.REQUIRED_COLUMNS
        ).to_csv(self.test_file, index=False)

        self.listing = {
            "listing_id": "TEST-VALID-001",
            "source": "Housing.com",
            "source_url": "https://example.com/test-valid-001",
            "collected_at": "2026-12-17",
            "locality": "Kharadi",
            "project_name": "Test Society",
            "property_type": "Apartment",
            "bhk": 2,
            "carpet_area_sqft": 800,
            "builtup_area_sqft": 1000,
            "asking_price_inr": 10000000,
            "price_per_sqft": 12500,
            "listing_status": "active",
            "verification_status": "pending",
            "price_per_sqft_basis": "carpet_area"
        }

    def tearDown(self):
        if self.test_file.exists():
            self.test_file.unlink()

    def test_valid_listing(self):
        ingestion.ingest_listing(self.listing)

        result = pd.read_csv(self.test_file)

        self.assertEqual(len(result), 1)
        self.assertEqual(result.loc[0, "price_per_sqft"], 12500)

    def test_invalid_area(self):
        self.listing["builtup_area_sqft"] = 700

        ingestion.ingest_listing(self.listing)

        result = pd.read_csv(self.test_file)
        self.assertEqual(len(result), 0)

    def test_incorrect_price_per_sqft(self):
        self.listing["price_per_sqft"] = 15000

        ingestion.ingest_listing(self.listing)

        result = pd.read_csv(self.test_file)
        self.assertEqual(len(result), 0)

    def test_invalid_bhk(self):
        self.listing["bhk"] = 2.5

        ingestion.ingest_listing(self.listing)

        result = pd.read_csv(self.test_file)
        self.assertEqual(len(result), 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
