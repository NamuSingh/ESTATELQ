import os
import json
import csv


class LocationService:

    def __init__(self, project_root: str):
        self.project_root = project_root

        # Detailed location intelligence
        self.locations_path = os.path.join(
            project_root,
            "data",
            "locations.json"
        )

        # ML dataset
        self.dataset_path = os.path.join(
            project_root,
            "data",
            "estateiq_pune_clean.csv"
        )

        self.locations = {}

        self._load_locations()

    def _load_locations(self):
        """Load detailed location intelligence from locations.json."""
        if os.path.exists(self.locations_path):
            try:
                with open(
                    self.locations_path,
                    "r",
                    encoding="utf-8"
                ) as f:
                    self.locations = json.load(f)

            except Exception as e:
                print(f"Error loading locations: {e}")
                self.locations = {}

    def get_all_locations(self) -> list:
        """
        Return all detailed location intelligence profiles.

        Currently these are the locations available in locations.json.
        """
        if not self.locations:
            self._load_locations()

        return list(self.locations.values())

    def get_location_by_name(self, name: str) -> dict:
        """Get detailed location intelligence by name."""
        if not self.locations:
            self._load_locations()

        # Case-insensitive lookup
        for loc_name, data in self.locations.items():
            if loc_name.lower() == name.lower():
                return data

        return None

    def get_supported_location_names(self) -> list:
        """
        Return all unique locations available in the ML dataset.

        These locations are the categories that the ML model
        can use for prediction.
        """

        if not os.path.exists(self.dataset_path):
            return []

        locations = set()

        try:
            with open(
                self.dataset_path,
                "r",
                encoding="utf-8"
            ) as f:

                reader = csv.DictReader(f)

                for row in reader:
                    location = row.get("site_location", "").strip()

                    if location:
                        locations.add(location)

        except Exception as e:
            print(f"Error loading ML locations: {e}")
            return []

        return sorted(locations)