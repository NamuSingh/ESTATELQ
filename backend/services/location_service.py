import os
import json

class LocationService:
    def __init__(self, project_root: str):
        self.project_root = project_root
        self.locations_path = os.path.join(project_root, "data", "locations.json")
        self.locations = {}
        self._load_locations()

    def _load_locations(self):
        if os.path.exists(self.locations_path):
            with open(self.locations_path, "r", encoding="utf-8") as f:
                self.locations = json.load(f)

    def get_all_locations(self) -> list:
        if not self.locations:
            self._load_locations()
        return list(self.locations.values())

    def get_location_by_name(self, name: str) -> dict:
        if not self.locations:
            self._load_locations()
        # Case insensitive lookup
        for loc_name, data in self.locations.items():
            if loc_name.lower() == name.lower():
                return data
        return None
