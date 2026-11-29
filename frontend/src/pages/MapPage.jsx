
import React, { useState, useEffect, useRef } from 'react';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  Circle,
  Polyline
} from 'react-leaflet';

import L from 'leaflet';

import {
  MapPin,
  Train,
  Briefcase,
  GraduationCap,
  ArrowRight,
  RefreshCw,
  Navigation
} from 'lucide-react';

import { api } from '../api/client';
import { formatCurrency, formatSqft } from '../utils/formatters';
import { InvestmentScoreBadge } from '../components/InvestmentScoreBadge';


// ============================================================
// FIX LEAFLET DEFAULT MARKER ICON
// ============================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',

  iconUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',

  shadowUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});


// ============================================================
// PROPERTY MARKER
// ============================================================

function createPropertyMarker(priceLakhs, invScore) {
  const isHigh = Number(invScore) >= 8.8;
  const bgColor = isHigh ? '#10B981' : '#6366F1';

  return L.divIcon({
    className: 'custom-property-pin',

    html: `
      <div
        style="
          background: ${bgColor};
          color: white;
          padding: 3px 6px;
          border-radius: 8px;
          font-weight: 800;
          font-size: 10px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
          border: 2px solid white;
          white-space: nowrap;
          display: flex;
          align-items: center;
          justify-content: center;
        "
      >
        ₹${priceLakhs}L
      </div>
    `,

    iconSize: [45, 25],
    iconAnchor: [22, 12]
  });
}


// ============================================================
// USER GPS MARKER
// ============================================================

const userLocationIcon = L.divIcon({
  className: 'user-location-pin',

  html: `
    <div
      style="
        width: 18px;
        height: 18px;
        background: #2563EB;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow:
          0 0 0 6px rgba(37, 99, 235, 0.20),
          0 4px 12px rgba(0,0,0,0.30);
      "
    ></div>
  `,

  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

// ============================================================
// PMPML BUS STOP ICON
// ============================================================

const busStopIcon = L.divIcon({
  className: 'pmpml-stop-pin',
  html: `
    <div style="
      width: 12px;
      height: 12px;
      background: #16A34A;
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0,0,0,0.35);
    "></div>
  `,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});
// ============================================================
// PMPML BOARDING & DESTINATION ICONS
// ============================================================

const busStartIcon = L.divIcon({
  className: 'pmpml-start-pin',
  html: `
    <div style="
      width: 16px;
      height: 16px;
      background: #2563EB;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const busEndIcon = L.divIcon({
  className: 'pmpml-end-pin',
  html: `
    <div style="
      width: 16px;
      height: 16px;
      background: #DC2626;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});
// ============================================================
// ROUTE AUTO ZOOM
// ============================================================

function RouteAutoZoom({ route, busRouteShape }) {
  const map = useMap();

  useEffect(() => {

    const coordinates =
      busRouteShape?.length > 0
        ? busRouteShape
        : route?.coordinates;

    if (!coordinates?.length) {
      return;
    }

    const bounds = L.latLngBounds(coordinates);

    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 15,
      duration: 1
    });

  }, [route, busRouteShape, map]);

  return null;
}


// ============================================================
// MAP PAN / ZOOM CONTROLLER
// ============================================================

function MapController({ center, zoom, route }) {
  const map = useMap();

  useEffect(() => {
    if (!center || route) return;

    map.flyTo(center, zoom, {
      duration: 1.2
    });
  }, [center, zoom, map, route]);

  return null;
}


// ============================================================
// PUNE CORRIDOR CENTERS
// ============================================================

const CORRIDOR_CENTERS = {
  'All Pune': [18.5500, 73.8300],
  Baner: [18.5590, 73.7868],
  Wakad: [18.5987, 73.7628],
  Hinjewadi: [18.5913, 73.7389],
  Kharadi: [18.5514, 73.9348],
  Kothrud: [18.5074, 73.8077],
  'Viman Nagar': [18.5679, 73.9143],
  'Koregaon Park': [18.5362, 73.8940],
  Hadapsar: [18.5089, 73.9259]
};


// ============================================================
// DISTANCE CALCULATION (HAVERSINE FORMULA)
// ============================================================
function formatBusTime(time) {
  if (!time) return '--';

  const [hours, minutes] = time.split(':');

  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0);

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (value) => (value * Math.PI) / 180;

  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c =
    2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return earthRadiusKm * c;
}


// ============================================================
// MAP PAGE
// ============================================================

export function MapPage({
  onSelectProperty,
  setActivePage
}) {

  // ==========================================================
  // PROPERTY STATE
  // ==========================================================

  const [properties, setProperties] = useState([]);

  const [selectedCorridor, setSelectedCorridor] =
    useState('All Pune');

  const [mapCenter, setMapCenter] =
    useState(CORRIDOR_CENTERS['All Pune']);

  const [mapZoom, setMapZoom] = useState(12);

  const [activeProperty, setActiveProperty] =
    useState(null);

      const [transitConnectivity, setTransitConnectivity] =
    useState(null);

  const [transitConnectivityLoading, setTransitConnectivityLoading] =
    useState(false);

      useEffect(() => {
    if (!activeProperty) {
      setTransitConnectivity(null);
      return;
    }

    const fetchTransitConnectivity = async () => {
      setTransitConnectivityLoading(true);

      try {
        const result = await api.getPropertyTransitConnectivity(
          activeProperty.latitude,
          activeProperty.longitude
        );

        setTransitConnectivity(result);
      } catch (error) {
        console.warn('Transit connectivity fetch failed:', error);
        setTransitConnectivity(null);
      } finally {
        setTransitConnectivityLoading(false);
      }
    };

    fetchTransitConnectivity();
  }, [activeProperty]);

  const [loading, setLoading] = useState(true);


  // ==========================================================
  // BHK FILTER
  // ==========================================================

  const [filterBhk, setFilterBhk] = useState(0);


  // ==========================================================
  // USER GPS STATE
  // ==========================================================

  const [userLocation, setUserLocation] =
    useState(null);

  const gpsWatchId = useRef(null);

  const [hasUserLocation, setHasUserLocation] =
    useState(false);


  // ==========================================================
  // ROUTE STATE
  // ==========================================================

  const [destination, setDestination] = useState('');

  const [route, setRoute] = useState(null);

  const [travelMode, setTravelMode] =
    useState('driving');

  const [routeLoading, setRouteLoading] =
    useState(false);

  // PMPML Bus Journey State
const [busJourneys, setBusJourneys] = useState([])
const [showAllBusJourneys, setShowAllBusJourneys] = useState(false);
const [busLoading, setBusLoading] = useState(false);
const [busRouteShape, setBusRouteShape] = useState([]);
const [selectedBusJourney, setSelectedBusJourney] = useState(null);
const [busRouteStops, setBusRouteStops] = useState([]);
const [busStartStopId, setBusStartStopId] = useState(null);
const [busEndStopId, setBusEndStopId] = useState(null);
  const [gpsLoading, setGpsLoading] =
    useState(false);

  const [gpsError, setGpsError] = useState('');

  // Prevent old requests from replacing newer routes.
  const routeRequestIdRef = useRef(0);
  // ============================================================
// LOAD ACTUAL PMPML BUS ROUTE SHAPE
// ============================================================

const handleSelectBusJourney = async (journey) => {
  try {
    setBusLoading(true);
    setGpsError('');

  setBusRouteShape([]);
  setBusRouteStops([]);
  setSelectedBusJourney(null);
  setBusStartStopId(
  journey.origin_stop?.stop_id ?? null
);

setBusEndStopId(
  journey.destination_stop?.stop_id ?? null
);
    const routeDetails = await api.getBusRouteDetails(
      journey.route_id
    );
    setBusRouteStops(routeDetails.stops || []);

    const shapeKey = `shape_${journey.route_id}`;

    const shapeData = routeDetails.shapes?.[shapeKey];

    if (!shapeData || !shapeData.length) {
      throw new Error('Bus route shape not found.');
    }

    const coordinates = shapeData
      .sort((a, b) => a.sequence - b.sequence)
      .map((point) => [
        Number(point.lat),
        Number(point.lon)
      ]);

    setBusRouteShape(coordinates);
    setSelectedBusJourney(journey);
    setRoute(null);

    console.log('PMPML Bus Shape Loaded:', coordinates);

   } catch (error) {
  console.error('Bus shape loading error:', error);

  setGpsError(
    error.message || 'Unable to load PMPML bus route.'
  );

  setBusRouteShape([]);
  setBusRouteStops([]);
  setSelectedBusJourney(null);
  setBusStartStopId(null);
setBusEndStopId(null);
}finally {
    setBusLoading(false);
  }
};


  // ==========================================================
  // LOAD PROPERTIES
  // ==========================================================

  useEffect(() => {

    async function loadProperties() {
      setLoading(true);

      try {
        const data = await api.getProperties({
          limit: 100
        });

        const safeData = Array.isArray(data)
          ? data
          : [];

        setProperties(safeData);

        if (safeData.length > 0) {
          setActiveProperty(safeData[0]);
        }

      } catch (err) {
        console.error(
          'Failed to load map properties:',
          err
        );

      } finally {
        setLoading(false);
      }
    }

    loadProperties();

  }, []);


  // ==========================================================
  // CLEANUP GPS WATCH
  // ==========================================================

  useEffect(() => {

    return () => {
      if (gpsWatchId.current !== null) {
        navigator.geolocation.clearWatch(
          gpsWatchId.current
        );
      }

      // Invalidate any unfinished route request.
      routeRequestIdRef.current += 1;
    };

  }, []);


  // ==========================================================
  // GET USER'S CURRENT LOCATION
  // ==========================================================

  const handleUseMyLocation = () => {

    if (!navigator.geolocation) {
      setGpsError(
        'Geolocation is not supported by this browser.'
      );
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    // Wait for a fresh GPS fix before recalculating.
    setHasUserLocation(false);

    if (gpsWatchId.current !== null) {
      navigator.geolocation.clearWatch(
        gpsWatchId.current
      );
    }

    gpsWatchId.current =
      navigator.geolocation.watchPosition(

        (position) => {

          const {
            latitude,
            longitude,
            accuracy
          } = position.coords;

          const location = {
            latitude,
            longitude,
            accuracy
          };

          setUserLocation(location);

          setHasUserLocation(true);

          setMapCenter([latitude, longitude]);
          setMapZoom(16);

          setSelectedCorridor(null);

          setGpsLoading(false);
        },

        (error) => {

          console.error(
            'GPS location error:',
            error
          );

          let message =
            'Unable to access your location.';

          switch (error.code) {

            case error.PERMISSION_DENIED:
              message =
                'Location permission was denied. Please allow location access in your browser.';
              break;

            case error.POSITION_UNAVAILABLE:
              message =
                'Your current location is unavailable.';
              break;

            case error.TIMEOUT:
              message =
                'Location request timed out. Please try again.';
              break;

            default:
              message =
                'Unable to access your location. Please try again.';
          }

          setGpsError(message);
          setGpsLoading(false);
          setHasUserLocation(false);
        },

        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
  };


  // ============================================================
  // SEARCH DESTINATION + CALCULATE ROUTE
  // ============================================================

  const handleSearchRoute = async (
    modeOverride = travelMode
  ) => {

    const requestId = ++routeRequestIdRef.current;

    if (!destination.trim()) {
      setGpsError('Please enter a destination.');
      setRouteLoading(false);
      return;
    }

    if (!userLocation) {
      setGpsError(
        'Please click Use My Location first.'
      );
      setRouteLoading(false);
      return;
    }

    // Metro is not implemented yet.
if (modeOverride === 'metro') {
  setRouteLoading(false);
  setBusLoading(false);

  setGpsError(
    'Metro routing is not available yet.'
  );

  return;
}

    setRouteLoading(true);
    setGpsError('');

    try {

      const destinationQuery = destination.trim();

      // STEP 1: GEOCODE DESTINATION

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
          destinationQuery + ', Pune, India'
        )}`
      );

      if (!response.ok) {
        throw new Error(
          'Destination search failed.'
        );
      }

      const results = await response.json();

      if (
        requestId !== routeRequestIdRef.current
      ) {
        return;
      }

      if (!results.length) {
        throw new Error(
          'Destination not found. Try a more specific place name.'
        );
      }

      const destinationCoords = {
        latitude: Number(results[0].lat),
        longitude: Number(results[0].lon)
      };

      // STEP 2: SEARCH PMPML BUS JOURNEYS

if (modeOverride === 'bus') {

  setBusLoading(true);
  setGpsError('');
  setBusJourneys([]);
  setRoute(null);

  try {

    const busData = await api.searchBusJourneys({

      origin_lat: userLocation.latitude,
      origin_lon: userLocation.longitude,

      destination_lat: destinationCoords.latitude,
      destination_lon: destinationCoords.longitude,

      max_stop_distance_km: 1.5,
      limit: 10

    });
    console.log('PMPML bus API response:', busData);

    if (requestId !== routeRequestIdRef.current) {
      return;
    }

    setBusJourneys(busData.journeys || []);

    if (!busData.journeys?.length) {
      setGpsError(
        'No direct PMPML bus journeys found for this destination.'
      );
    }

  } catch (error) {

    if (requestId === routeRequestIdRef.current) {
      console.error('PMPML bus search error:', error);
      setGpsError(error.message);
    }

  } finally {

    if (requestId === routeRequestIdRef.current) {
      setBusLoading(false);
    }

  }

  return;
}

      // STEP 2: SELECT ROUTING SERVICE

      const routingService =
        modeOverride === 'walking'
          ? 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/'
          : 'https://router.project-osrm.org/route/v1/driving/';

      // STEP 3: CALCULATE ROUTE

      const routeResponse = await fetch(
        `${routingService}${userLocation.longitude},${userLocation.latitude};${destinationCoords.longitude},${destinationCoords.latitude}?overview=full&geometries=geojson`
      );

      if (!routeResponse.ok) {
        throw new Error(
          'Unable to calculate route.'
        );
      }

      const routeData = await routeResponse.json();

      if (
        requestId !== routeRequestIdRef.current
      ) {
        return;
      }

      if (
        routeData.code !== 'Ok' ||
        !routeData.routes?.length
      ) {
        throw new Error(
          'No route found for this destination.'
        );
      }

      const roadRoute = routeData.routes[0];

      // STEP 4: SAVE ROUTE

      const calculatedRoute = {
        coordinates:
          roadRoute.geometry.coordinates.map(
            ([longitude, latitude]) => [
              latitude,
              longitude
            ]
          ),

        distanceKm: Number(
          (roadRoute.distance / 1000).toFixed(2)
        ),

        durationMinutes: Math.round(
          roadRoute.duration / 60
        ),

        mode: modeOverride,

        destination: destinationQuery
      };

      setRoute(calculatedRoute);

      console.log(
        'Route calculated:',
        calculatedRoute
      );

    } catch (error) {

      if (
        requestId === routeRequestIdRef.current
      ) {
        console.error(
          'Route calculation error:',
          error
        );

        setGpsError(error.message);
      }

    } finally {

      if (
        requestId === routeRequestIdRef.current
      ) {
        setRouteLoading(false);
      }
    }
  };


  // ============================================================
  // AUTOMATIC ROUTE CALCULATION
  // ============================================================

  useEffect(() => {

    if (
      !destination.trim() ||
      !hasUserLocation ||
      !userLocation
    ) {
      return;
    }

    const timer = setTimeout(() => {

      handleSearchRoute(travelMode);

    }, 1000);

    return () => clearTimeout(timer);

  }, [
    destination,
    travelMode,
    hasUserLocation
  ]);


  // ==========================================================
  // CORRIDOR CLICK
  // ==========================================================

  const handleCorridorClick = (name) => {

    setSelectedCorridor(name);

    const coords = CORRIDOR_CENTERS[name];

    if (!coords) return;

    setMapCenter(coords);

    setMapZoom(
      name === 'All Pune' ? 12 : 14
    );
  };


  // ==========================================================
  // PROPERTY FILTER
  // ==========================================================

  const filteredProperties =
    properties.filter((property) => {

      if (
        selectedCorridor &&
        selectedCorridor !== 'All Pune' &&
        property.location !== selectedCorridor
      ) {
        return false;
      }

      if (
        filterBhk > 0 &&
        Number(property.bhk) !== filterBhk
      ) {
        return false;
      }

      return true;
    });


  // ============================================================
  // ADD USER-TO-PROPERTY DISTANCE
  // ============================================================

  const propertiesWithDistance =
    filteredProperties.map((property) => {

      if (!userLocation) {
        return {
          ...property,
          distance_from_user_km: null
        };
      }

      if (
        property.latitude === undefined ||
        property.longitude === undefined
      ) {
        return {
          ...property,
          distance_from_user_km: null
        };
      }

      const distance = calculateDistanceKm(
        userLocation.latitude,
        userLocation.longitude,
        Number(property.latitude),
        Number(property.longitude)
      );

      return {
        ...property,
        distance_from_user_km:
          Number(distance.toFixed(2))
      };
    });


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">


        {/* TITLE */}

        <div>

          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">

            <MapPin className="w-4 h-4" />

            <span>
              Interactive Geospatial GIS
            </span>

          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Geospatial Property & Amenity Map
          </h1>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Explore property locations and nearby infrastructure across Pune.
          </p>

        </div>


        {/* =================================================
            HEADER ACTIONS
            ================================================= */}

        <div className="flex flex-col sm:flex-row gap-2">


          {/* TRAVEL MODE SELECTOR */}

          <div className="flex gap-2 flex-wrap">

            {[
              { id: 'driving', label: '🚗 Car' },
              { id: 'bus', label: '🚌 Bus' },
              { id: 'metro', label: '🚇 Metro' },
              { id: 'walking', label: '🚶 Walking' }

            ].map((mode) => (

              <button
                key={mode.id}
                type="button"

                onClick={() => {

                  setTravelMode(mode.id);

                  setGpsError('');

                  // Do not clear the existing route.
                  // The automatic effect will calculate
                  // the new supported route.

                }}

                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  travelMode === mode.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-300'
                }`}
              >
                {mode.label}
              </button>

            ))}

          </div>


          {/* DESTINATION INPUT */}

          <input
            type="text"
            value={destination}

            onChange={(e) =>
              setDestination(e.target.value)
            }

            placeholder="Enter destination..."

            className="px-4 py-2 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white text-xs outline-none"
          />


          {/* USE MY LOCATION */}

          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={gpsLoading}

            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2"
          >

            {gpsLoading ? (

              <RefreshCw className="w-3.5 h-3.5 animate-spin" />

            ) : (

              <Navigation className="w-3.5 h-3.5" />

            )}

            {gpsLoading
              ? 'Locating...'
              : 'Use My Location'}

          </button>

        </div>


        {/* =================================================
            ROUTE DISTANCE AND TRAVEL TIME
            ================================================= */}

        {route && (

          <div className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 dark:bg-navy-800 border border-blue-200 dark:border-slate-700 px-4 py-3">

            <div>

              <p className="text-xs text-slate-500 dark:text-slate-400">

                {route.mode === 'walking'
                  ? 'Walking Distance'
                  : 'Driving Distance'}

              </p>

              <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
                {route.distanceKm} km
              </p>

            </div>


            <div className="h-8 w-px bg-slate-300 dark:bg-slate-600" />


            <div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estimated Time
              </p>

              <p className="text-sm font-bold text-blue-600 dark:text-blue-400">

                {route.durationMinutes >= 60

                  ? `${Math.floor(route.durationMinutes / 60)} hr ${route.durationMinutes % 60} min`

                  : `${route.durationMinutes} min`}

              </p>

            </div>


            {routeLoading && (

              <div className="ml-auto flex items-center gap-1 text-xs text-blue-500">

                <RefreshCw className="w-3 h-3 animate-spin" />

                Updating...

              </div>

            )}

          </div>

        )}


        {/* LOADING WHEN NO ROUTE EXISTS */}

        {!route && routeLoading && (

          <div className="mt-3 text-xs text-blue-500 flex items-center gap-2">

            <RefreshCw className="w-3.5 h-3.5 animate-spin" />

            Calculating route...

          </div>

        )}

      </div>
       {/* =====================================================
   {/* =====================================================
    PMPML BUS JOURNEY RESULTS
    ===================================================== */}

{travelMode === 'bus' && (

  <div className="glass-panel rounded-2xl p-5 space-y-4">

    <div className="flex items-center justify-between">

      <div>
        <h2 className="text-lg font-black text-slate-900 dark:text-white">
          🚌 PMPML Bus Journeys
        </h2>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Direct scheduled bus connections in Pune
        </p>
      </div>

      {busLoading && (
        <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />
      )}

    </div>

    {busLoading ? (

      <p className="text-sm text-blue-500">
        Searching PMPML bus journeys...
      </p>

    ) : busJourneys.length > 0 ? (

      <div className="space-y-3">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          {(showAllBusJourneys
            ? busJourneys
            : busJourneys.slice(0, 3)
          ).map((journey, index) => (

            <div
              key={`${journey.trip_id}-${index}`}
              onClick={() => handleSelectBusJourney(journey)}
              className={`rounded-xl border p-4 space-y-3 cursor-pointer transition-all ${
                selectedBusJourney?.trip_id === journey.trip_id
                  ? 'border-blue-500 bg-blue-50 dark:bg-navy-800 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
              }`}
            >

              <div className="flex items-center justify-between">

                <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                  Bus {journey.route_number || journey.route_id}
                </span>

                <span className="text-xs text-slate-500">
                  {journey.stops_count ?? '—'} stops
                </span>

              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <p className="text-[10px] text-slate-500 uppercase">
                    Departure
                  </p>

                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatBusTime(journey.departure_time)}
                  </p>

                  <p className="text-xs text-slate-500">
                    {journey.origin_stop?.stop_name || 'Boarding stop'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-500 uppercase">
                    Arrival
                  </p>

                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatBusTime(journey.arrival_time)}
                  </p>

                  <p className="text-xs text-slate-500">
                    {journey.destination_stop?.stop_name || 'Destination stop'}
                  </p>
                </div>

              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-xs">

                <span className="text-slate-500">
                  Walking distance
                </span>

                <span className="font-bold text-emerald-600">
                  {Number(journey.total_walk_km || 0).toFixed(2)} km
                </span>

              </div>

            </div>

          ))}

        </div>

        {busJourneys.length > 3 && (

          <button
            type="button"
            onClick={() => setShowAllBusJourneys(prev => !prev)}
            className="w-full mt-3 py-2 text-sm font-bold text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-50 dark:hover:bg-navy-800 transition-all"
          >
            {showAllBusJourneys
              ? 'Show fewer journeys'
              : `Show ${busJourneys.length - 3} more journeys`}
          </button>

        )}

      </div>

    ) : (

      <p className="text-sm text-slate-500 dark:text-slate-400">
        Enter a destination, enable your GPS and select Bus to search for journeys.
      </p>

    )}

  </div>

)}
{/* SELECTED BUS JOURNEY SUMMARY */}

{selectedBusJourney && (

  <div className="glass-panel rounded-2xl p-5 border border-blue-200 dark:border-slate-700 space-y-4">

    <div className="flex items-center justify-between">

      <h3 className="text-lg font-black text-slate-900 dark:text-white">
        🚌 Selected Journey
      </h3>

      <span className="px-3 py-1 rounded-lg bg-blue-100 dark:bg-navy-800 text-blue-600 dark:text-blue-400 text-xs font-bold">
        Bus {selectedBusJourney.route_number || selectedBusJourney.route_id}
      </span>

    </div>

    <div className="flex items-center gap-3">

      <div className="w-3 h-3 rounded-full bg-blue-600 shrink-0" />

      <div>
        <p className="text-[10px] uppercase text-slate-500">
          Boarding
        </p>

        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {selectedBusJourney.origin_stop?.stop_name || 'Boarding Stop'}
        </p>

        <p className="text-xs text-slate-500">
          {formatBusTime(selectedBusJourney.departure_time)}
        </p>
      </div>

    </div>

    <div className="ml-1.5 border-l-2 border-dashed border-slate-300 dark:border-slate-600 h-7" />

    <div className="flex items-center gap-3">

      <div className="w-3 h-3 rounded-full bg-red-600 shrink-0" />

      <div>
        <p className="text-[10px] uppercase text-slate-500">
          Destination
        </p>

        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {selectedBusJourney.destination_stop?.stop_name || 'Destination Stop'}
        </p>

        <p className="text-xs text-slate-500">
          {formatBusTime(selectedBusJourney.arrival_time)}
        </p>
      </div>

    </div>

    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">

      <div className="rounded-xl bg-slate-50 dark:bg-navy-900 p-3">
        <p className="text-[10px] text-slate-500 uppercase">
          Stops
        </p>

        <p className="text-lg font-black text-slate-900 dark:text-white">
          {selectedBusJourney.stops_count ?? '--'}
        </p>
      </div>

      <div className="rounded-xl bg-slate-50 dark:bg-navy-900 p-3">
        <p className="text-[10px] text-slate-500 uppercase">
          Walking
        </p>
        <p className="text-lg font-black text-emerald-600">
          {Number(selectedBusJourney.total_walk_km || 0).toFixed(2)} km
        </p>
      </div>
    </div>
    <p className="text-xs text-slate-500 dark:text-slate-400">
      Blue marker = Boarding • Red marker = Destination • Green markers = Bus stops
    </p>

  </div>

)}

      {/* =====================================================
          GPS STATUS
          ===================================================== */}

      {userLocation && (

        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300">

          <div className="font-bold">
            📍 Your current location detected
          </div>

          <div className="mt-1 text-[11px]">

            Latitude: {userLocation.latitude.toFixed(5)}

            {' • '}

            Longitude: {userLocation.longitude.toFixed(5)}

            {' • '}

            Accuracy: approximately {Math.round(userLocation.accuracy)} m

          </div>

        </div>

      )}


      {/* =====================================================
          ERROR MESSAGE
          ===================================================== */}

      {gpsError && (

        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-300">

          {gpsError}

        </div>

      )}


      {/* =====================================================
          CORRIDOR BUTTONS
          ===================================================== */}

      <div className="flex flex-wrap gap-1.5">

        {Object.keys(CORRIDOR_CENTERS).map(
          (corridor) => (

            <button
              key={corridor}

              onClick={() =>
                handleCorridorClick(corridor)
              }

              className={`
                px-3 py-1.5 rounded-xl text-xs font-semibold transition-all

                ${
                  selectedCorridor === corridor
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
                }
              `}
            >
              {corridor}
            </button>

          )
        )}

      </div>


      {/* =====================================================
          BHK FILTER
          ===================================================== */}

      <div className="flex items-center gap-2 flex-wrap">

        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
          Filter by BHK:
        </span>

        <button
          type="button"
          onClick={() => setFilterBhk(0)}

          className={`
            px-3 py-1.5 rounded-lg text-xs font-semibold
            ${
              filterBhk === 0
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400'
            }
          `}
        >
          All
        </button>


        {[1, 2, 3, 4, 5].map((bhk) => (

          <button
            key={bhk}
            type="button"
            onClick={() => setFilterBhk(bhk)}

            className={`
              px-3 py-1.5 rounded-lg text-xs font-semibold
              ${
                filterBhk === bhk
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400'
              }
            `}
          >
            {bhk} BHK
          </button>

        ))}

      </div>


      {/* =====================================================
          MAIN MAP + PROPERTY PREVIEW
          ===================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">


        {/* ===================================================
            LEAFLET MAP
            =================================================== */}

        <div className="lg:col-span-8 glass-panel p-2 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col">


          {loading ? (

            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">

              <RefreshCw className="w-8 h-8 animate-spin text-brand-500" />

              <p className="text-xs font-semibold">
                Initializing OpenStreetMap Geospatial Layer...
              </p>

            </div>

          ) : (

            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              scrollWheelZoom={true}
              className="w-full h-full rounded-2xl"
            >

              <MapController
                center={mapCenter}
                zoom={mapZoom}
                route={route}
              />

              <RouteAutoZoom
  route={route}
  busRouteShape={busRouteShape}
/>


              {/* OPENSTREETMAP */}

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />


              {/* USER LOCATION MARKER */}

              {userLocation && (

                <Marker
                  position={[
                    userLocation.latitude,
                    userLocation.longitude
                  ]}
                  icon={userLocationIcon}
                >

                  <Popup>

                    <div className="text-xs p-2">

                      <div className="font-bold text-blue-600 mb-1">
                        📍 You are here
                      </div>

                      <div>
                        Latitude: {userLocation.latitude.toFixed(5)}
                      </div>

                      <div>
                        Longitude: {userLocation.longitude.toFixed(5)}
                      </div>

                      <div className="mt-1 text-slate-500">
                        Accuracy: approximately{' '}
                        {Math.round(userLocation.accuracy)} m
                      </div>

                    </div>

                  </Popup>

                </Marker>

              )}


              {/* GPS ACCURACY CIRCLE */}

              {userLocation && (

                <Circle
                  center={[
                    userLocation.latitude,
                    userLocation.longitude
                  ]}

                  radius={userLocation.accuracy}

                  pathOptions={{
                    color: '#2563EB',
                    fillColor: '#2563EB',
                    fillOpacity: 0.12,
                    weight: 1
                  }}
                />

              )}


              {/* ROAD ROUTE */}

              {route && (

                <Polyline
                  positions={route.coordinates}

                  pathOptions={{
                    color: '#2563EB',
                    weight: 6,
                    opacity: 0.85
                  }}
                />

              )}
              {/* ACTUAL PMPML BUS ROUTE */}

{busRouteShape.length > 0 && (

  <Polyline
    positions={busRouteShape}

    pathOptions={{
      color: '#16A34A',
      weight: 7,
      opacity: 0.9
    }}
  />

)}
{/* PMPML BUS STOP MARKERS */}
{busRouteStops.map((stop, index) => {
  const lat = Number(stop.stop_lat);
  const lon = Number(stop.stop_lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  const stopId = String(stop.stop_id ?? '');

  const isBoardingStop =
    busStartStopId !== null &&
    stopId === String(busStartStopId);

  const isDestinationStop =
    busEndStopId !== null &&
    stopId === String(busEndStopId);

  const markerIcon = isBoardingStop
    ? busStartIcon
    : isDestinationStop
      ? busEndIcon
      : busStopIcon;

  const stopLabel = isBoardingStop
    ? 'Boarding Stop'
    : isDestinationStop
      ? 'Destination Stop'
      : 'Intermediate Bus Stop';

  const stopColor = isBoardingStop
    ? 'text-blue-600'
    : isDestinationStop
      ? 'text-red-600'
      : 'text-green-600';

  return (
    <Marker
      key={stop.stop_id || index}
      position={[lat, lon]}
      icon={markerIcon}
    >
      <Popup>
        <div className="text-xs p-2">
          <div className={`font-bold ${stopColor} mb-1`}>
            🚌 {stopLabel}
          </div>

          <div className="font-semibold">
            {stop.stop_name}
          </div>

          <div className="text-slate-500 mt-1">
            Stop ID: {stop.stop_id}
          </div>
        </div>
      </Popup>
    </Marker>
  );
})}

              {/* PROPERTY MARKERS */}

              {propertiesWithDistance.map(
                (property) => {

                  if (
                    property.latitude === undefined ||
                    property.longitude === undefined ||
                    property.latitude === null ||
                    property.longitude === null
                  ) {
                    return null;
                  }

                  return (

                    <Marker
                      key={property.id}

                      position={[
                        Number(property.latitude),
                        Number(property.longitude)
                      ]}

                      icon={createPropertyMarker(
                        property.price,
                        property.investment_score
                      )}

                      eventHandlers={{
                        click: () =>
                          setActiveProperty(property)
                      }}
                    >

                      <Popup>

                        <div className="p-3 w-56 text-slate-100">

                          <div className="text-[10px] text-brand-400 font-bold uppercase">
                            {property.location}
                          </div>

                          <div className="text-xs font-bold line-clamp-1 mb-1">
                            {property.name}
                          </div>

                          <div className="text-sm font-black text-white">
                            {formatCurrency(property.price)}
                          </div>

                          <div className="text-[10px] text-slate-300 mt-1">

                            {property.bhk} BHK

                            {' • '}

                            {formatSqft(property.total_sqft)}

                            {' • Yield: '}

                            {property.rental_yield}%

                          </div>


                          {userLocation &&
                            property.distance_from_user_km !== null && (

                              <div className="text-[10px] text-blue-300 mt-1 font-semibold">
                                📍 {property.distance_from_user_km} km from you
                              </div>

                            )}


                          <button
                            onClick={() =>
                              onSelectProperty(property)
                            }

                            className="w-full mt-2 py-1 px-2 rounded-md bg-brand-600 hover:bg-brand-500 text-white text-[10px] font-bold text-center"
                          >
                            View Full Dossier
                          </button>

                        </div>

                      </Popup>

                    </Marker>

                  );
                }
              )}

            </MapContainer>

          )}


          {/* MAP OVERLAY */}

          <div className="absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-white text-xs font-semibold flex items-center gap-2">

            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />

            <span>
              {filteredProperties.length} Properties Displayed
            </span>

          </div>

        </div>


        {/* =====================================================
            SELECTED PROPERTY DOSSIER
            ===================================================== */}

        <div className="lg:col-span-4 glass-panel p-6 rounded-3xl overflow-y-auto flex flex-col justify-between">


          {activeProperty ? (

            <div className="space-y-4">


              {/* PROPERTY IMAGE */}

              <div className="relative h-44 rounded-2xl overflow-hidden">

                <img
                  src={activeProperty.image_url}
                  alt={activeProperty.name}
                  className="w-full h-full object-cover"
                />

                <div className="absolute top-2 right-2">

                  <InvestmentScoreBadge
                    score={activeProperty.investment_score}
                  />

                </div>

                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 text-white text-xs font-bold">

                  {formatCurrency(
                    activeProperty.price
                  )}

                </div>

              </div>


              {/* PROPERTY NAME */}

              <div>

                <div className="text-xs text-brand-600 dark:text-brand-400 font-bold uppercase">
                  📍 {activeProperty.location}, Pune
                </div>


                {userLocation &&
                  activeProperty.latitude !== undefined &&
                  activeProperty.longitude !== undefined && (

                    <div className="mt-1 text-xs font-semibold text-blue-500 dark:text-blue-400">

                      📍{' '}

                      {calculateDistanceKm(
                        userLocation.latitude,
                        userLocation.longitude,
                        Number(activeProperty.latitude),
                        Number(activeProperty.longitude)
                      ).toFixed(2)}{' '}

                      km from you

                    </div>

                  )}


                <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                  {activeProperty.name}
                </h3>

              </div>


              {/* KEY SPECS */}

              <div className="grid grid-cols-2 gap-2 text-xs">


                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">

                  <span className="text-slate-400 block text-[10px]">
                    Configuration
                  </span>

                  <span className="font-bold text-slate-900 dark:text-white">

                    {activeProperty.bhk} BHK

                    {' • '}

                    {activeProperty.bath} Bath

                  </span>

                </div>


                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">

                  <span className="text-slate-400 block text-[10px]">
                    Gross Yield
                  </span>

                  <span className="font-black text-emerald-500">
                    {activeProperty.rental_yield}%
                  </span>

                </div>


                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">

                  <span className="text-slate-400 block text-[10px]">
                    Area
                  </span>

                  <span className="font-bold text-slate-900 dark:text-white">

                    {formatSqft(
                      activeProperty.total_sqft
                    )}

                  </span>

                </div>


                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-100 dark:border-slate-800">

                  <span className="text-slate-400 block text-[10px]">
                    Rate
                  </span>

                  <span className="font-bold text-brand-500">
                    ₹{activeProperty.price_per_sqft}/sqft
                  </span>

                </div>

              </div>
{/* PMPML TRANSIT CONNECTIVITY */}
<div className="mb-4 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 space-y-2">

  <div className="flex items-center justify-between">
    <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">
      PMPML Bus Connectivity
    </span>

    {transitConnectivity && (
      <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400">
        {transitConnectivity.connectivity}
      </span>
    )}
  </div>

  {transitConnectivityLoading ? (
    <p className="text-xs text-slate-400">
      Analyzing nearby bus connectivity...
    </p>
  ) : transitConnectivity ? (
    <>
      <div className="text-xs text-slate-500">
        Nearest Bus Stop
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {transitConnectivity.nearest_stop?.stop_name ?? 'Unavailable'}
        </span>

        <span className="font-bold text-brand-600 dark:text-brand-400">
          {transitConnectivity.nearest_stop
            ? `${transitConnectivity.nearest_stop.distance_km.toFixed(2)} km`
            : 'N/A'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">

        <div className="rounded-lg bg-white dark:bg-slate-800 p-2">
          <div className="text-[10px] text-slate-400">
            Stops within 500m
          </div>
          <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">
            {transitConnectivity.stops_within_500m}
          </div>
        </div>

        <div className="rounded-lg bg-white dark:bg-slate-800 p-2">
          <div className="text-[10px] text-slate-400">
            Stops within 1km
          </div>
          <div className="font-bold text-slate-800 dark:text-slate-200 text-sm">
            {transitConnectivity.stops_within_1km}
          </div>
        </div>

      </div>
    </>
  ) : (
    <p className="text-xs text-slate-400">
      Transit connectivity data unavailable.
    </p>
  )}

</div>

              {/* NEARBY AMENITIES */}

              <div className="space-y-1.5 text-xs">

                <span className="font-bold text-slate-700 dark:text-slate-300 block text-[11px]">
                  Transit & Hotspot Proximity:
                </span>


                <div className="flex items-center justify-between text-slate-500 py-1 border-b border-slate-100 dark:border-slate-800/80">

                  <span className="flex items-center gap-1.5">

                    <Train className="w-3.5 h-3.5 text-brand-500" />

                    Metro Station

                  </span>

                  <span className="font-bold text-slate-800 dark:text-slate-200">

                    {activeProperty.nearby_amenities?.metro_station_km ?? 1.2} km

                  </span>

                </div>


                <div className="flex items-center justify-between text-slate-500 py-1 border-b border-slate-100 dark:border-slate-800/80">

                  <span className="flex items-center gap-1.5">

                    <Briefcase className="w-3.5 h-3.5 text-brand-500" />

                    IT Tech Park

                  </span>

                  <span className="font-bold text-slate-800 dark:text-slate-200">

                    {activeProperty.nearby_amenities?.it_park_km ?? 2.5} km

                  </span>

                </div>


                <div className="flex items-center justify-between text-slate-500 py-1">

                  <span className="flex items-center gap-1.5">

                    <GraduationCap className="w-3.5 h-3.5 text-brand-500" />

                    Top School

                  </span>

                  <span className="font-bold text-slate-800 dark:text-slate-200">

                    {activeProperty.nearby_amenities?.top_school_km ?? 0.9} km

                  </span>

                </div>

              </div>


              {/* FULL DOSSIER BUTTON */}

              <button
                onClick={() =>
                  onSelectProperty(activeProperty)
                }

                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2 mt-4"
              >

                <span>
                  Open Full Property Dossier
                </span>

                <ArrowRight className="w-3.5 h-3.5" />

              </button>

            </div>

          ) : (

            <div className="text-center py-20 text-slate-400 text-xs">
              Click any property pin on the map to inspect its analytics.
            </div>

          )}

        </div>

      </div>

    </div>

  );
}
