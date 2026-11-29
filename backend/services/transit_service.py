import os
import csv
import math
from collections import defaultdict


class TransitService:
    """
    PMPML transit service for ESTATELQ.

    Loads GTFS data from:
        data/gtfs/

    Supports:
        - Stops and coordinates
        - Routes
        - Trips
        - Stop times
        - Route shapes
        - Nearest bus stops
        - Route details
    """

    def __init__(self, project_root: str):
        self.project_root = project_root
        self.gtfs_dir = os.path.join(project_root, "data", "gtfs")

        self.stops = {}
        self.routes = {}
        self.trips = {}
        self.stop_times = defaultdict(list)
        self.shapes = defaultdict(list)
        self.trip_stop_sequences = defaultdict(list)
        self.route_trips = defaultdict(list)

        self.loaded = False
        self.errors = []

        self._load_gtfs()

    # --------------------------------------------------
    # CSV LOADER
    # --------------------------------------------------

    def _read_csv(self, filename):
        path = os.path.join(self.gtfs_dir, filename)

        if not os.path.exists(path):
            self.errors.append(f"Missing file: {filename}")
            return []

        try:
            with open(path, "r", encoding="utf-8-sig", newline="") as file:
                reader = csv.DictReader(file)
                return list(reader)

        except Exception as e:
            self.errors.append(f"Error reading {filename}: {e}")
            return []

    # --------------------------------------------------
    # LOAD GTFS DATA
    # --------------------------------------------------

    def _load_gtfs(self):
        print("[TRANSIT] Loading PMPML GTFS data...")

        if not os.path.isdir(self.gtfs_dir):
            self.errors.append("GTFS directory not found.")
            print("[TRANSIT] GTFS directory not found.")
            return

        self._load_stops()
        self._load_routes()
        self._load_trips()
        self._load_stop_times()
        self._load_shapes()

        self.loaded = bool(self.stops and self.routes)

        print(
            f"[TRANSIT] Loaded {len(self.stops)} stops, "
            f"{len(self.routes)} routes, "
            f"{len(self.trips)} trips, "
            f"{len(self.shapes)} shapes."
        )

        if self.errors:
            for error in self.errors:
                print(f"[TRANSIT WARNING] {error}")

    # --------------------------------------------------
    # STOPS
    # --------------------------------------------------

    def _load_stops(self):
        for row in self._read_csv("stops.txt"):
            stop_id = row.get("stop_id", "").strip()

            if not stop_id:
                continue

            try:
                self.stops[stop_id] = {
                    "stop_id": stop_id,
                    "stop_name": row.get("stop_name", "").strip(),
                    "stop_lat": float(row.get("stop_lat", 0)),
                    "stop_lon": float(row.get("stop_lon", 0)),
                }

            except (ValueError, TypeError):
                continue

    # --------------------------------------------------
    # ROUTES
    # --------------------------------------------------

    def _load_routes(self):
        for row in self._read_csv("routes.txt"):
            route_id = row.get("route_id", "").strip()

            if not route_id:
                continue

            self.routes[route_id] = {
                "route_id": route_id,
                "agency_id": row.get("agency_id", ""),
                "route_short_name": row.get("route_short_name", ""),
                "route_long_name": row.get("route_long_name", ""),
                "route_type": row.get("route_type", ""),
            }

    # --------------------------------------------------
    # TRIPS
    # --------------------------------------------------

    def _load_trips(self):
        for row in self._read_csv("trips.txt"):
            trip_id = row.get("trip_id", "").strip()
            route_id = row.get("route_id", "").strip()

            if not trip_id or not route_id:
                continue

            self.trips[trip_id] = {
                "trip_id": trip_id,
                "route_id": route_id,
                "service_id": row.get("service_id", ""),
                "trip_headsign": row.get("trip_headsign", ""),
                "direction_id": row.get("direction_id", ""),
                "shape_id": row.get("shape_id", ""),
            }

            self.route_trips[route_id].append(trip_id)

    # --------------------------------------------------
    # STOP TIMES
    # --------------------------------------------------

    def _load_stop_times(self):
        for row in self._read_csv("stop_times.txt"):
            trip_id = row.get("trip_id", "").strip()
            stop_id = row.get("stop_id", "").strip()

            if not trip_id or not stop_id:
                continue

            try:
                sequence = int(row.get("stop_sequence", 0))
            except (ValueError, TypeError):
                sequence = 0

            stop_time = {
                "trip_id": trip_id,
                "stop_id": stop_id,
                "arrival_time": row.get("arrival_time", ""),
                "departure_time": row.get("departure_time", ""),
                "stop_sequence": sequence,
            }

            self.stop_times[trip_id].append(stop_time)

        # Sort stops chronologically within each trip
        for trip_id in self.stop_times:
            self.stop_times[trip_id].sort(
                key=lambda item: item["stop_sequence"]
            )

        # Build ordered stop sequence for every trip
        for trip_id in self.stop_times:
            self.trip_stop_sequences[trip_id] = [
                item["stop_id"]
                for item in self.stop_times[trip_id]
        ]

    # --------------------------------------------------
    # ROUTE SHAPES
    # --------------------------------------------------

    def _load_shapes(self):
        rows = self._read_csv("shapes.txt")

        for row in rows:
            shape_id = row.get("shape_id", "").strip()

            if not shape_id:
                continue

            try:
                lat = float(row.get("shape_pt_lat"))
                lon = float(row.get("shape_pt_lon"))
                sequence = int(row.get("shape_pt_sequence", 0))

                self.shapes[shape_id].append({
                    "lat": lat,
                    "lon": lon,
                    "sequence": sequence,
                })

            except (ValueError, TypeError):
                continue

        # Sort shape points geographically in their GTFS sequence
        for shape_id in self.shapes:
            self.shapes[shape_id].sort(
                key=lambda point: point["sequence"]
            )

    # --------------------------------------------------
    # DISTANCE CALCULATION
    # --------------------------------------------------

    @staticmethod
    def _distance_km(lat1, lon1, lat2, lon2):
        """
        Haversine distance between two GPS coordinates.
        Returns distance in kilometers.
        """

        earth_radius = 6371.0

        lat1, lon1, lat2, lon2 = map(
            math.radians,
            [lat1, lon1, lat2, lon2]
        )

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = (
            math.sin(dlat / 2) ** 2
                + math.cos(lat1)
                * math.cos(lat2)
                * math.sin(dlon / 2) ** 2
        )

        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

        return earth_radius * c

    # --------------------------------------------------
    # NEAREST BUS STOPS
    # --------------------------------------------------

    def get_nearest_stops(
        self,
        latitude: float,
        longitude: float,
        limit: int = 10
    ):
        """
        Find nearest PMPML stops to a user's GPS coordinates.
        """

        if not self.loaded:
            return []

        nearby = []

        for stop in self.stops.values():
            distance = self._distance_km(
                latitude,
                longitude,
                stop["stop_lat"],
                stop["stop_lon"]
            )

            nearby.append({
                **stop,
                "distance_km": round(distance, 3)
            })

        nearby.sort(key=lambda item: item["distance_km"])

        return nearby[:limit]

    # --------------------------------------------------
    # ROUTE DETAILS
    # --------------------------------------------------
    # --------------------------------------------------
    # PROPERTY TRANSIT CONNECTIVITY
    # --------------------------------------------------

    def get_property_transit_summary(
        self,
        latitude: float,
        longitude: float
    ):
        """
        Analyze nearby PMPML bus stops for a property.
        """

        nearby_stops = self.get_nearest_stops(
            latitude,
            longitude,
            limit=20
        )

        stops_within_500m = [
            stop for stop in nearby_stops
            if stop["distance_km"] <= 0.5
        ]

        stops_within_1km = [
            stop for stop in nearby_stops
            if stop["distance_km"] <= 1.0
        ]

        nearest_stop = (
            nearby_stops[0]
            if nearby_stops
            else None
        )

        if nearest_stop is None:
            connectivity = "Limited"
        elif nearest_stop["distance_km"] <= 0.3:
            connectivity = "Excellent"
        elif nearest_stop["distance_km"] <= 0.6:
            connectivity = "Good"
        elif nearest_stop["distance_km"] <= 1.0:
            connectivity = "Moderate"
        else:
            connectivity = "Limited"

        return {
            "connectivity": connectivity,
            "nearest_stop": nearest_stop,
            "stops_within_500m": len(stops_within_500m),
            "stops_within_1km": len(stops_within_1km),
            "nearby_stops": stops_within_1km
        }
    def get_route_details(self, route_id: str):
        """
        Return route information, ordered stops, trips and shape coordinates.

        Stops are kept in first-seen order rather than using a set,
        which avoids arbitrary ordering in the API response.

        Note:
        The response combines stops from trips belonging to this route.
        A future journey planner should use each trip's individual
        stop sequence for accurate direction and journey calculations.
        """

        route = self.routes.get(route_id)

        if not route:
            return None

        route_trip_ids = self.route_trips.get(route_id, [])

        route_stops = []
        seen_stops = set()
        route_shapes = {}

        for trip_id in route_trip_ids:
            trip = self.trips.get(trip_id, {})
            shape_id = trip.get("shape_id")

            # Preserve stop order from each trip
            for stop_id in self.trip_stop_sequences.get(trip_id, []):
                if stop_id not in seen_stops:
                    seen_stops.add(stop_id)
                    route_stops.append(stop_id)

            # Load route geometry
            if shape_id and shape_id in self.shapes:
                route_shapes[shape_id] = self.shapes[shape_id]

        stops = [
            self.stops[stop_id]
            for stop_id in route_stops
            if stop_id in self.stops
        ]

        return {
            "route": route,
            "trip_count": len(route_trip_ids),
            "stops": stops,
            "shapes": route_shapes
        }


    # --------------------------------------------------
    # DIRECT BUS JOURNEY SEARCH
    # --------------------------------------------------

    def find_direct_journeys(self, origin_stop_id: str, destination_stop_id: str):
        """
        Find buses that travel directly from the origin stop
        to the destination stop without any transfer.
        """

        journeys = []

        for trip_id, stop_sequence in self.trip_stop_sequences.items():

            if origin_stop_id not in stop_sequence:
                continue

            if destination_stop_id not in stop_sequence:
                continue

            origin_index = stop_sequence.index(origin_stop_id)
            destination_index = stop_sequence.index(destination_stop_id)

            # Destination must come after origin in the same trip
            if destination_index <= origin_index:
                continue

            trip = self.trips.get(trip_id, {})
            route_id = trip.get("route_id")
            route = self.routes.get(route_id, {})

            trip_times = self.stop_times.get(trip_id, [])

            origin_time = trip_times[origin_index]
            destination_time = trip_times[destination_index]

            journeys.append({
                "trip_id": trip_id,
                "route_id": route_id,
                "route_number": route.get("route_short_name"),
                "route_name": route.get("route_long_name"),
                "origin_stop": self.stops.get(origin_stop_id),
                "destination_stop": self.stops.get(destination_stop_id),
                "departure_time": origin_time.get("departure_time"),
                "arrival_time": destination_time.get("arrival_time"),
                "stops_count": destination_index - origin_index,
                "intermediate_stops": stop_sequence[
                    origin_index + 1:destination_index
                ],
            })

        return journeys

        # --------------------------------------------------
    # COORDINATE-BASED DIRECT JOURNEY SEARCH
    # --------------------------------------------------

    def find_journeys_by_coordinates(
        self,
        origin_lat: float,
        origin_lon: float,
        destination_lat: float,
        destination_lon: float,
        max_stop_distance_km: float = 1.5,
        limit: int = 10
    ):
        """
        Find direct bus journeys using origin and destination coordinates.

        1. Find nearby origin stops.
        2. Find nearby destination stops.
        3. Search direct trips between candidate stop pairs.
        4. Rank results by walking distance and bus travel.
        """

        if not self.loaded:
            return []

        origin_stops = self.get_nearest_stops(
            origin_lat,
            origin_lon,
            limit=20
        )

        destination_stops = self.get_nearest_stops(
            destination_lat,
            destination_lon,
            limit=20
        )

        # Keep stops within the allowed walking radius
        origin_stops = [
            stop for stop in origin_stops
            if stop["distance_km"] <= max_stop_distance_km
        ]

        destination_stops = [
            stop for stop in destination_stops
            if stop["distance_km"] <= max_stop_distance_km
        ]

        journeys = []

        for origin_stop in origin_stops:
            for destination_stop in destination_stops:

                if origin_stop["stop_id"] == destination_stop["stop_id"]:
                    continue

                direct_journeys = self.find_direct_journeys(
                    origin_stop["stop_id"],
                    destination_stop["stop_id"]
                )

                for journey in direct_journeys:
                    journey["origin_walk_km"] = origin_stop["distance_km"]
                    journey["destination_walk_km"] = destination_stop["distance_km"]
                    journey["total_walk_km"] = round(
                        origin_stop["distance_km"]
                        + destination_stop["distance_km"],
                        3
                    )

                    journeys.append(journey)

        # Rank journeys by walking distance first
        journeys.sort(
            key=lambda journey: (
                journey["total_walk_km"],
                journey["stops_count"]
            )
        )

        # Remove duplicate trips for the same boarding/alighting pair
        unique_journeys = []
        seen = set()

        for journey in journeys:
            key = (
                journey["trip_id"],
                journey["origin_stop"]["stop_id"],
                journey["destination_stop"]["stop_id"]
            )

            if key not in seen:
                seen.add(key)
                unique_journeys.append(journey)

        return unique_journeys[:limit]
    # --------------------------------------------------
    # SERVICE STATUS
    # --------------------------------------------------

    def get_status(self):
        return {
            "loaded": self.loaded,
            "gtfs_directory": self.gtfs_dir,
            "stop_count": len(self.stops),
            "route_count": len(self.routes),
            "trip_count": len(self.trips),
            "stop_time_trip_count": len(self.stop_times),
            "shape_count": len(self.shapes),
            "errors": self.errors,
        }