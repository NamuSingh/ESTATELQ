const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function fetchJSON(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP Error ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[API Client] Error on ${endpoint}:`, err.message);
    throw err;
  }
}

export const api = {
  // ML Price Prediction
  predictPrice: async (data) => {
    return fetchJSON('/predict', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  predictPriceGBLog: async (data) => {
    return fetchJSON('/predict-gb-log', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  predictPriceRFPipeline: async (data) => {
    return fetchJSON('/predict-rf-pipeline', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  getSupportedLocations: async () => {
    return fetchJSON('/locations/supported');
  },

  // Properties Search & Discovery
  getProperties: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return fetchJSON(`/properties${queryString}`);
  },

  getPropertyById: async (id) => {
    return fetchJSON(`/properties/${id}`);
  },

  // Personalized Recommendations
  getRecommendations: async (preferences) => {
    return fetchJSON('/recommend', {
      method: 'POST',
      body: JSON.stringify(preferences),
    });
  },

  // Property Comparison
  compareProperties: async (propertyIds) => {
    return fetchJSON('/compare', {
      method: 'POST',
      body: JSON.stringify({ property_ids: propertyIds }),
    });
  },

  // Investment Analytics & EMI
  analyzeInvestment: async (payload) => {
    return fetchJSON('/investment-analysis', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Future Price Compounding
  predictFuturePrice: async (payload) => {
    return fetchJSON('/future-price', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Location Intelligence
  getLocations: async () => {
    return fetchJSON('/locations');
  },

  // Public Transit - PMPML Bus Journey Search
  searchBusJourneys: async (params) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query.append(key, value);
      }
    });

    return fetchJSON(`/transit/journeys/search?${query.toString()}`);
  },
  // Get PMPML Bus Route Details & Shape
  getBusRouteDetails: async (routeId) => {
    return fetchJSON(`/transit/routes/${routeId}`);
  },
  // Property PMPML Transit Connectivity
  getPropertyTransitConnectivity: async (latitude, longitude) => {
    const query = new URLSearchParams({
      latitude,
      longitude,
    });

    return fetchJSON(`/transit/property-connectivity?${query.toString()}`);
  },
  getLocationDetail: async (locationName) => {
    return fetchJSON(`/locations/${encodeURIComponent(locationName)}`);
  },

  // Market Statistics
  getMarketStats: async () => {
    return fetchJSON('/market-stats');
  },
  
  // Source-backed Asking Listings
  getAskingListings: async (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value);
      }
    });

    const queryString = query.toString()
      ? `?${query.toString()}`
      : '';

    return fetchJSON(`/asking-listings${queryString}`);
  },
getAskingLocalities: async () => {
  return fetchJSON('/asking-listings/localities');
},



  // RAG AI Chatbot
  sendChatMessage: async (message, history = []) => {
    return fetchJSON('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  }
};
