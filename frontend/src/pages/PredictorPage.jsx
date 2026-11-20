import React, {
  useCallback,
  useEffect,
  useState
} from 'react';

import {
  Calculator,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Cpu,
  BarChart3,
  ArrowRight,
  RotateCcw
} from 'lucide-react';

import { api } from '../api/client';


/*
 * Keep these values exactly aligned with the values
 * expected by the production ML pipeline.
 *
 * The labels shown to the user are cleaner, while the
 * values sent to the backend preserve the dataset format.
 */
const AREA_TYPES = [
  {
    value: 'Super built-up  Area',
    label: 'Super built-up Area'
  },
  {
    value: 'Built-up  Area',
    label: 'Built-up Area'
  },
  {
    value: 'Plot  Area',
    label: 'Plot Area'
  },
  {
    value: 'Carpet  Area',
    label: 'Carpet Area'
  }
];
const AVAILABILITY_OPTIONS = [
  'Ready To Move',
  '14-Jul', '14-Nov',
  '15-Aug', '15-Dec', '15-Jun', '15-Nov', '15-Oct',
  '16-Dec', '16-Jan', '16-Jul', '16-Mar', '16-Nov', '16-Oct', '16-Sep',
  '17-Apr', '17-Aug', '17-Dec', '17-Feb', '17-Jan', '17-Jul',
  '17-Jun', '17-Mar', '17-May', '17-Nov', '17-Oct', '17-Sep',
  '18-Apr', '18-Aug', '18-Dec', '18-Feb', '18-Jan', '18-Jul',
  '18-Jun', '18-Mar', '18-May', '18-Nov', '18-Oct', '18-Sep',
  '19-Apr', '19-Aug', '19-Dec', '19-Feb', '19-Jan', '19-Jul',
  '19-Jun', '19-Mar', '19-May', '19-Nov', '19-Oct', '19-Sep',
  '20-Apr', '20-Aug', '20-Dec', '20-Feb', '20-Jan', '20-Jul',
  '20-Jun', '20-Mar', '20-May', '20-Nov', '20-Oct', '20-Sep',
  '21-Aug', '21-Dec', '21-Feb', '21-Jan', '21-Jul', '21-Jun',
  '21-Mar', '21-May', '21-Nov', '21-Oct', '21-Sep',
  '22-Dec', '22-Jan', '22-Jun', '22-Mar', '22-May', '22-Nov'
];


const DEFAULT_LOCATION = 'Aundh';
const DEFAULT_AREA_TYPE = 'Super built-up  Area';


export function PredictorPage({
  initialProperty,
  setActivePage,
  onNavigateToAnalytics
}) {

  // =========================================================
  // CURRENT PROPERTY STATE
  // =========================================================

  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(true);

  const [location, setLocation] = useState(
    initialProperty?.location || DEFAULT_LOCATION
  );

  const [areaType, setAreaType] = useState(
    initialProperty?.area_type || DEFAULT_AREA_TYPE
  );
  const [availability, setAvailability] = useState(
  initialProperty?.availability || 'Ready To Move'
);

  const [totalSqft, setTotalSqft] = useState(
    initialProperty?.total_sqft || 1200
  );

  const [bhk, setBhk] = useState(
    initialProperty?.bhk || 2
  );

  const [bath, setBath] = useState(
    initialProperty?.bath || 2
  );

  const [balcony, setBalcony] = useState(
    initialProperty?.balcony ?? 1
  );


  // =========================================================
  // CURRENT PROPERTY PREDICTION
  // =========================================================

  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);


  // =========================================================
  // WHAT-IF SIMULATOR STATE
  // =========================================================

  const [whatIfLocation, setWhatIfLocation] = useState(
    initialProperty?.location || DEFAULT_LOCATION
  );

  const [whatIfAreaType, setWhatIfAreaType] = useState(
    initialProperty?.area_type || DEFAULT_AREA_TYPE
  );
  const [whatIfAvailability, setWhatIfAvailability] = useState(
  initialProperty?.availability || 'Ready To Move'
);

  const [whatIfSqft, setWhatIfSqft] = useState(
    initialProperty?.total_sqft || 1200
  );

  const [whatIfBhk, setWhatIfBhk] = useState(
    initialProperty?.bhk || 2
  );

  const [whatIfBath, setWhatIfBath] = useState(
    initialProperty?.bath || 2
  );

  const [whatIfBalcony, setWhatIfBalcony] = useState(
    initialProperty?.balcony ?? 1
  );

  const [whatIfLoading, setWhatIfLoading] = useState(false);
  const [whatIfPrediction, setWhatIfPrediction] = useState(null);


  // =========================================================
  // LOAD SUPPORTED LOCATIONS FROM BACKEND
  // =========================================================

  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      try {
        const supportedLocations =
          await api.getSupportedLocations();

        if (!isMounted) {
          return;
        }

        const nextLocations = Array.isArray(
          supportedLocations
        )
          ? supportedLocations
          : [];

        setLocations(nextLocations);

        if (nextLocations.length > 0) {
          const preferredLocation =
            initialProperty?.location ||
            DEFAULT_LOCATION;

          const nextLocation =
            nextLocations.includes(
              preferredLocation
            )
              ? preferredLocation
              : nextLocations[0];

          setLocation(nextLocation);
          setWhatIfLocation(nextLocation);
        }
      } catch (err) {
        console.error(
          'Failed to load supported locations:',
          err
        );
      } finally {
        if (isMounted) {
          setLocationsLoading(false);
        }
      }
    };

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, [initialProperty]);


  // =========================================================
  // CURRENT PROPERTY PREDICTION
  // =========================================================

  const handlePredict = useCallback(
    async (e) => {

      if (e) {
        e.preventDefault();
      }

      setLoading(true);

      try {
        const res = await api.predictPrice({
          location,
          area_type: areaType,
          total_sqft: Number(totalSqft),
          bhk: Number(bhk),
          bath: Number(bath),
          balcony: Number(balcony)
        });

        setPrediction(res);

      } catch (err) {

        console.error(
          'Prediction failed:',
          err
        );

      } finally {

        setLoading(false);
      }
    },
    [
      location,
      areaType,
      totalSqft,
      bhk,
      bath,
      balcony
    ]
  );


  // =========================================================
  // INITIAL PROPERTY SYNC
  // =========================================================

  useEffect(() => {

    if (!initialProperty) {
      return;
    }

    const newLocation =
      initialProperty.location ||
      DEFAULT_LOCATION;

    const newAreaType =
      initialProperty.area_type ||
      DEFAULT_AREA_TYPE;

    const newSqft =
      initialProperty.total_sqft ||
      1200;

    const newBhk =
      initialProperty.bhk ||
      2;

    const newBath =
      initialProperty.bath ||
      2;

    const newBalcony =
      initialProperty.balcony ?? 1;


    setLocation(newLocation);
    setAreaType(newAreaType);
    setTotalSqft(newSqft);
    setBhk(newBhk);
    setBath(newBath);
    setBalcony(newBalcony);


    // Keep What-If simulator synchronized
    setWhatIfLocation(newLocation);
    setWhatIfAreaType(newAreaType);
    setWhatIfSqft(newSqft);
    setWhatIfBhk(newBhk);
    setWhatIfBath(newBath);
    setWhatIfBalcony(newBalcony);

    // Clear previous predictions because
    // the property context has changed.
    setPrediction(null);
    setWhatIfPrediction(null);

  }, [initialProperty]);


  // =========================================================
  // AUTO PREDICTION
  // =========================================================
  //
  // IMPORTANT:
  // The production model uses ALL 6 features:
  //
  // location
  // area_type
  // total_sqft
  // bhk
  // bath
  // balcony
  //
  // Therefore all 6 values belong in the dependency list.
  // =========================================================

  useEffect(() => {

    if (locationsLoading) {
      return;
    }

    if (!location) {
      return;
    }

    handlePredict();

  }, [
    location,
    areaType,
    totalSqft,
    bhk,
    bath,
    balcony,
    locationsLoading,
    handlePredict
  ]);


  // =========================================================
  // WHAT-IF SIMULATOR
  // =========================================================

  const handleWhatIfPredict = async () => {

    setWhatIfLoading(true);

    try {

      const res = await api.predictPriceGBLog({
        location: whatIfLocation,
        area_type: whatIfAreaType,
        total_sqft: Number(whatIfSqft),
        bhk: Number(whatIfBhk),
        bath: Number(whatIfBath),
        balcony: Number(whatIfBalcony)
      });

      setWhatIfPrediction(res);

    } catch (err) {

      console.error(
        'What-If prediction failed:',
        err
      );

    } finally {

      setWhatIfLoading(false);
    }
  };


  // =========================================================
  // RESET WHAT-IF SIMULATOR
  // =========================================================

  const resetWhatIf = () => {

    setWhatIfLocation(location);
    setWhatIfAreaType(areaType);
    setWhatIfSqft(totalSqft);
    setWhatIfBhk(bhk);
    setWhatIfBath(bath);
    setWhatIfBalcony(balcony);

    setWhatIfPrediction(null);
  };


  // =========================================================
  // WHAT-IF COMPARISON CALCULATIONS
  // =========================================================

  const currentPrice =
    prediction?.predicted_price !== undefined &&
    prediction?.predicted_price !== null
      ? Number(prediction.predicted_price)
      : null;

  const whatIfPrice =
    whatIfPrediction?.predicted_price !== undefined &&
    whatIfPrediction?.predicted_price !== null
      ? Number(whatIfPrediction.predicted_price)
      : null;


  const priceDifference =
    currentPrice !== null &&
    whatIfPrice !== null
      ? whatIfPrice - currentPrice
      : null;


  const percentageDifference =
    currentPrice !== null &&
    currentPrice !== 0 &&
    whatIfPrice !== null
      ? (
          (whatIfPrice - currentPrice) /
          currentPrice
        ) * 100
      : null;


  const currentPricePerSqft =
    prediction?.price_per_sqft !== undefined &&
    prediction?.price_per_sqft !== null
      ? Number(prediction.price_per_sqft)
      : null;


  const whatIfPricePerSqft =
    whatIfPrediction?.price_per_sqft !== undefined &&
    whatIfPrediction?.price_per_sqft !== null
      ? Number(whatIfPrediction.price_per_sqft)
      : null;


  // =========================================================
  // SEND CURRENT PROPERTY TO ANALYTICS
  // =========================================================

const handleRunAnalytics = () => {

    if (
      !prediction ||
      !onNavigateToAnalytics
    ) {
      return;
    }
    console.log("ROI button clicked", {
  prediction,
  hasAnalyticsHandler: Boolean(onNavigateToAnalytics),
});

    const predictedPrice = Number(
      prediction.predicted_price
    );


    /*
       * Pass the Analytics-friendly field names directly.
     *
     * AnalyticsPage reads predicted_price when
     * initializing the property cost.
     *
     * We also preserve the property information
     * needed by the Analytics context.
     */
    onNavigateToAnalytics({
      predicted_price: predictedPrice,

      location,

      total_sqft: Number(totalSqft),

      bhk: Number(bhk),

      bath: Number(bath),

      balcony: Number(balcony),

      area_type: areaType
    });
  };


  // =========================================================
  // DYNAMIC AREA LABEL
  // =========================================================

  const currentAreaLabel =
    AREA_TYPES.find(
      (item) => item.value === areaType
    )?.label ||
    'Property Area';


  const whatIfAreaLabel =
    AREA_TYPES.find(
      (item) => item.value === whatIfAreaType
    )?.label ||
    'Property Area';


  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold mb-2">

          <Cpu className="w-3.5 h-3.5 text-brand-500" />

          <span>
            Machine Learning Inference Pipeline
          </span>

        </div>


        <h1 className="text-3xl font-black text-slate-900 dark:text-white">

          AI-Powered Property Price Valuation

        </h1>


        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">

          Trained on 13,171 cleaned property records using supervised
          multi-variable regression.

        </p>

      </div>


      {/* =====================================================
          MAIN VALUATION AREA
      ===================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">


        {/* ===================================================
            PROPERTY INPUT FORM
        =================================================== */}

        <form
          onSubmit={handlePredict}
          className="lg:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl space-y-5"
        >

          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">

            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">

              <Calculator className="w-4 h-4 text-brand-500" />

              Property Specifications

            </h2>

            <span className="text-[11px] text-slate-400">

              Endpoint: POST /predict

            </span>

          </div>


          {/* LOCATION */}

          <div>

            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

              Micro-Market Location

            </label>


            <select
              value={location}
              onChange={(e) =>
                setLocation(e.target.value)
              }
              disabled={locationsLoading}
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >

              {locations.map((loc) => (

                <option
                  key={loc}
                  value={loc}
                >
                  {loc}
                </option>

              ))}

            </select>

          </div>


          {/* AREA TYPE */}

          <div>

            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

              Area Type

            </label>


            <select
              value={areaType}
              onChange={(e) =>
                setAreaType(e.target.value)
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >

              {AREA_TYPES.map((item) => (

                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>

              ))}

            </select>

          </div>
             {/* AVAILABILITY */}

          <div>

            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Property Availability
            </label>

            <select
              value={availability}
              onChange={(e) =>
                setAvailability(e.target.value)
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
            >

              {AVAILABILITY_OPTIONS.map((item) => (

                <option
                  key={item}
                  value={item}
                >
                  {item === 'Ready To Move'
                    ? 'Ready To Move'
                    : `Possession: ${item}`}
                </option>

              ))}

            </select>

          </div>

          {/* TOTAL AREA */}

          <div>

            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">

              <span>
                {currentAreaLabel}
              </span>

              <span className="text-brand-600 dark:text-brand-400">

                {Number(totalSqft).toLocaleString('en-IN')}
                {' '}
                sq.ft

              </span>

            </div>


            <input
              type="range"
              min="400"
              max="5000"
              step="50"
              value={totalSqft}
              onChange={(e) =>
                setTotalSqft(
                  Number(e.target.value)
                )
              }
              className="w-full accent-brand-500 cursor-pointer"
            />


            <div className="flex justify-between text-[10px] text-slate-400 mt-1">

              <span>
                400 sq.ft
              </span>

              <span>
                2,500 sq.ft
              </span>

              <span>
                5,000 sq.ft
              </span>

            </div>

          </div>


          {/* BHK */}

          <div>

            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

              Bedrooms (BHK)

            </label>


            <div className="grid grid-cols-5 gap-2">

              {[1, 2, 3, 4, 5].map((val) => (

                <button
                  type="button"
                  key={val}
                  onClick={() =>
                    setBhk(val)
                  }
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                    bhk === val
                      ? 'bg-brand-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-navy-950 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-800'
                  }`}
                >
                  {val} BHK
                </button>

              ))}

            </div>

          </div>


          {/* BATHROOMS + BALCONIES */}

          <div className="grid grid-cols-2 gap-4">


            {/* BATHROOMS */}

            <div>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                Bathrooms

              </label>


              <select
                value={bath}
                onChange={(e) =>
                  setBath(
                    Number(e.target.value)
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >

                {[1, 2, 3, 4, 5].map((num) => (

                  <option
                    key={num}
                    value={num}
                  >
                    {num}{' '}
                    {num === 1
                      ? 'Bathroom'
                      : 'Bathrooms'}
                  </option>

                ))}

              </select>

            </div>


            {/* BALCONIES */}

            <div>

              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                Balconies

              </label>


              <select
                value={balcony}
                onChange={(e) =>
                  setBalcony(
                    Number(e.target.value)
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              >

                {[0, 1, 2, 3, 4].map((num) => (

                  <option
                    key={num}
                    value={num}
                  >
                    {num}{' '}
                    {num === 1
                      ? 'Balcony'
                      : 'Balconies'}
                  </option>

                ))}

              </select>

            </div>

          </div>


          {/* PREDICT BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
          >

            <Sparkles className="w-4 h-4 text-cyan-300" />

            <span>
              {loading
                ? 'Evaluating Model...'
                : 'Calculate Property Valuation'}
            </span>

          </button>

        </form>


        {/* ===================================================
            PREDICTION RESULTS
        =================================================== */}

        <div className="lg:col-span-7 space-y-6">

          {prediction && (

            <div className="glass-panel p-6 sm:p-8 rounded-3xl border-brand-500/40 relative overflow-hidden bg-gradient-to-br from-white via-white to-brand-50/50 dark:from-navy-900 dark:via-navy-900 dark:to-navy-950">


              {/* PREDICTION HEADER */}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">

                <div>

                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">

                    Estimated Fair Market Value

                  </span>


                  <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white mt-1">

                    ₹{prediction.predicted_price}
                    {' '}
                    Lakhs

                  </div>


                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">

                    ₹
                    {prediction.price_per_sqft?.toLocaleString(
                      'en-IN'
                    )}

                    /sq.ft for {bhk} BHK in {location}

                  </div>

                </div>


                {/* MODEL R² */}

                <div className="p-3.5 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-center shrink-0">

                  <div className="text-[10px] uppercase font-bold text-brand-600 dark:text-brand-400">

                    Model R²

                  </div>

                  <div className="text-2xl font-black text-brand-600 dark:text-brand-300">

                    {prediction.model_r2}

                  </div>

                  <div className="text-[10px] text-slate-400">

                    {prediction.model_used}

                  </div>

                </div>

              </div>


              {/* PRICE RANGE + BENCHMARK */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">


                {/* PRICE RANGE */}

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">

                  <div className="text-xs text-slate-400 font-semibold">

                    Predicted Price Range

                  </div>


                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">

                    ₹{prediction.price_range?.min_price}L
                    {' – '}
                    ₹{prediction.price_range?.max_price}L

                  </div>


                  <div className="text-[11px] text-slate-500 mt-0.5">

                    Prediction range based on held-out model errors

                  </div>

                </div>


                {/* MARKET BENCHMARK */}

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">

                  <div className="text-xs text-slate-400 font-semibold">

                    Market Benchmark Rate

                  </div>


                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-1">

                    ₹
                    {prediction.historical_location_avg?.toLocaleString(
                      'en-IN'
                    )}
                    /sq.ft

                  </div>


                  <div className="text-[11px] text-emerald-500 font-medium mt-0.5">

                    {prediction.valuation_verdict}

                  </div>

                </div>

              </div>


              {/* ACTION BUTTONS */}

              <div className="flex flex-wrap items-center gap-3 pt-2">

                <button
                  type="button"
                  onClick={handleRunAnalytics}
                  disabled={!prediction}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
                >

                  <TrendingUp className="w-4 h-4" />

                  <span>
                    Run 10-Yr ROI & EMI Analysis
                  </span>

                </button>


                <button
                  type="button"
                  onClick={() =>
                    setActivePage(
                      'recommendations'
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 transition-all flex items-center gap-1.5"
                >

                  <Sparkles className="w-4 h-4 text-brand-500" />

                  <span>
                    Find Matched Properties
                  </span>

                </button>

              </div>

            </div>

          )}


          {/* =================================================
              ALGORITHM PERFORMANCE BENCHMARK
          ================================================= */}

          <div className="glass-panel p-6 rounded-3xl space-y-4">

            <div className="flex items-center justify-between">

              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">

                <BarChart3 className="w-4 h-4 text-brand-500" />

                Algorithm Performance Benchmark (Trained on dataset)

              </h3>


              <span className="text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">

                Evaluated Models

              </span>

            </div>


            <div className="overflow-x-auto">

              <table className="w-full text-left text-xs">

                <thead>

                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold">

                    <th className="pb-3">
                      Algorithm
                    </th>

                    <th className="pb-3">
                      MAE (Error)
                    </th>

                    <th className="pb-3">
                      RMSE
                    </th>

                    <th className="pb-3">
                      R² Score
                    </th>

                    <th className="pb-3 text-right">
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">


                  {/* GRADIENT BOOSTING */}

                  <tr className="bg-brand-500/5">

                    <td className="py-3 font-sans font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1.5">

                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />

                      Gradient Boosting Regressor

                    </td>

                    <td className="py-3 text-slate-700 dark:text-slate-300">
                      ₹35.25 Lakhs
                    </td>

                    <td className="py-3 text-slate-700 dark:text-slate-300">
                      ₹75.85 Lakhs
                    </td>

                    <td className="py-3 font-bold text-emerald-500">
                      0.7074
                    </td>

                    <td className="py-3 text-right font-sans">

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">

                        Production (Active)

                      </span>

                    </td>

                  </tr>


                  {/* RANDOM FOREST */}

                  <tr>

                    <td className="py-3 font-sans font-medium text-slate-700 dark:text-slate-300">

                      Random Forest Regressor

                    </td>

                    <td className="py-3 text-slate-500">
                      ₹35.04 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      ₹80.36 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      0.6715
                    </td>

                    <td className="py-3 text-right font-sans text-slate-400">
                      Evaluated
                    </td>

                  </tr>


                  {/* DECISION TREE */}

                  <tr>

                    <td className="py-3 font-sans font-medium text-slate-700 dark:text-slate-300">

                      Decision Tree Regressor

                    </td>

                    <td className="py-3 text-slate-500">
                      ₹37.97 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      ₹95.12 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      0.5398
                    </td>

                    <td className="py-3 text-right font-sans text-slate-400">
                      Baseline
                    </td>

                  </tr>


                  {/* LINEAR REGRESSION */}

                  <tr>

                    <td className="py-3 font-sans font-medium text-slate-700 dark:text-slate-300">

                      Linear Regression

                    </td>

                    <td className="py-3 text-slate-500">
                      ₹40.35 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      ₹86.85 Lakhs
                    </td>

                    <td className="py-3 text-slate-500">
                      0.6164
                    </td>

                    <td className="py-3 text-right font-sans text-slate-400">
                      Baseline
                    </td>

                  </tr>

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>


      {/* =====================================================
          PHASE 3 — WHAT-IF PROPERTY SIMULATOR
      ===================================================== */}

      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">


        {/* SIMULATOR HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          <div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold mb-2">

              <Sparkles className="w-3.5 h-3.5" />

              Phase 3

            </div>


            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">

              What-If Property Simulator

            </h2>


            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">

              Explore how changing property characteristics can affect the
              ML-based valuation.

            </p>

          </div>


          <button
            type="button"
            onClick={resetWhatIf}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-navy-700 transition-all flex items-center gap-1.5"
          >

            <RotateCcw className="w-3.5 h-3.5" />

            Reset

          </button>

        </div>


        {/* CURRENT VS WHAT-IF */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


          {/* CURRENT PROPERTY */}

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">

            <div className="flex items-center justify-between mb-5">

              <div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">

                  Current Property

                </h3>

                <p className="text-[11px] text-slate-400 mt-0.5">

                  Existing valuation

                </p>

              </div>


              <div className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-navy-800 text-[10px] font-bold text-slate-500 dark:text-slate-400">

                BASELINE

              </div>

            </div>


            <div className="grid grid-cols-2 gap-3 text-xs">


              <div>

                <span className="text-slate-400">
                  Location
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {location}
                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  Area Type
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {currentAreaLabel}
                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  Area
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">

                  {Number(totalSqft).toLocaleString(
                    'en-IN'
                  )}
                  {' '}
                  sq.ft

                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  BHK
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {bhk}
                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  Bathrooms
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {bath}
                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  Balconies
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {balcony}
                </p>

              </div>


              <div>

                <span className="text-slate-400">
                  Predicted Value
                </span>

                <p className="font-black text-brand-600 dark:text-brand-400 mt-1">

                  {currentPrice !== null
                    ? `₹${currentPrice.toFixed(2)}L`
                    : '—'}

                </p>

              </div>

            </div>

          </div>


          {/* WHAT-IF PROPERTY */}

          <div className="p-5 rounded-2xl bg-brand-500/5 border border-brand-500/20">

            <div className="flex items-center justify-between mb-5">

              <div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">

                  Modified Property

                </h3>

                <p className="text-[11px] text-slate-400 mt-0.5">

                  Change the inputs and simulate

                </p>

              </div>


              <div className="px-2 py-1 rounded-lg bg-brand-500/10 text-[10px] font-bold text-brand-600 dark:text-brand-400">

                WHAT-IF

              </div>

            </div>


            <div className="space-y-4">


              {/* WHAT-IF LOCATION */}

              <div>

                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                  Location

                </label>


                <select
                  value={whatIfLocation}
                  onChange={(e) =>
                    setWhatIfLocation(
                      e.target.value
                    )
                  }
                  disabled={locationsLoading}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                >

                  {locations.map((loc) => (

                    <option
                      key={loc}
                      value={loc}
                    >
                      {loc}
                    </option>

                  ))}

                </select>

              </div>
              {/* WHAT-IF AVAILABILITY */}

<div>

  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
    Property Availability
  </label>

  <select
    value={whatIfAvailability}
    onChange={(e) =>
      setWhatIfAvailability(e.target.value)
    }
    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
  >

    {AVAILABILITY_OPTIONS.map((item) => (

      <option
        key={item}
        value={item}
      >
        {item === 'Ready To Move'
          ? 'Ready To Move'
          : `Possession: ${item}`}
      </option>

    ))}

  </select>

</div>

              {/* WHAT-IF AREA TYPE */}

              <div>

                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                  Area Type

                </label>


                <select
                  value={whatIfAreaType}
                  onChange={(e) =>
                    setWhatIfAreaType(
                      e.target.value
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500"
                >

                  {AREA_TYPES.map((item) => (

                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>

                  ))}

                </select>

              </div>


              {/* WHAT-IF AREA */}

              <div>

                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">

                  <span>
                    {whatIfAreaLabel}
                  </span>

                  <span className="text-brand-600 dark:text-brand-400">

                    {Number(whatIfSqft).toLocaleString(
                      'en-IN'
                    )}
                    {' '}
                    sq.ft

                  </span>

                </div>


                <input
                  type="range"
                  min="400"
                  max="5000"
                  step="50"
                  value={whatIfSqft}
                  onChange={(e) =>
                    setWhatIfSqft(
                      Number(e.target.value)
                    )
                  }
                  className="w-full accent-brand-500 cursor-pointer"
                />


                <div className="flex justify-between text-[10px] text-slate-400 mt-1">

                  <span>
                    400
                  </span>

                  <span>
                    2,500
                  </span>

                  <span>
                    5,000 sq.ft
                  </span>

                </div>

              </div>


              {/* WHAT-IF BHK */}

              <div>

                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                  Bedrooms (BHK)

                </label>


                <div className="grid grid-cols-5 gap-2">

                  {[1, 2, 3, 4, 5].map(
                    (val) => (

                      <button
                        type="button"
                        key={val}
                        onClick={() =>
                          setWhatIfBhk(
                            val
                          )
                        }
                        className={`py-2 rounded-xl text-xs font-bold transition-all ${
                          whatIfBhk === val
                            ? 'bg-brand-600 text-white shadow-md'
                            : 'bg-white dark:bg-navy-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                        }`}
                      >

                        {val}

                      </button>

                    )
                  )}

                </div>

              </div>


              {/* WHAT-IF BATH + BALCONY */}

              <div className="grid grid-cols-2 gap-3">


                <div>

                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                    Bathrooms

                  </label>


                  <select
                    value={whatIfBath}
                    onChange={(e) =>
                      setWhatIfBath(
                        Number(e.target.value)
                      )
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                  >

                    {[1, 2, 3, 4, 5].map(
                      (num) => (

                        <option
                          key={num}
                          value={num}
                        >
                          {num}
                        </option>

                      )
                    )}

                  </select>

                </div>


                <div>

                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">

                    Balconies

                  </label>


                  <select
                    value={whatIfBalcony}
                    onChange={(e) =>
                      setWhatIfBalcony(
                        Number(e.target.value)
                      )
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                  >

                    {[0, 1, 2, 3, 4].map(
                      (num) => (

                        <option
                          key={num}
                          value={num}
                        >
                          {num}
                        </option>

                      )
                    )}

                  </select>

                </div>

              </div>


              {/* WHAT-IF BUTTON */}

              <button
                type="button"
                onClick={handleWhatIfPredict}
                disabled={whatIfLoading}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
              >

                <Sparkles className="w-4 h-4" />

                {whatIfLoading
                  ? 'Running What-If Analysis...'
                  : 'Run What-If Valuation'}

              </button>

            </div>

          </div>

        </div>


        {/* =================================================
            WHAT-IF RESULT
        ================================================= */}

        {whatIfPrediction && prediction && (

          <div className="p-6 rounded-2xl bg-gradient-to-r from-brand-500/10 via-white to-brand-500/5 dark:from-brand-500/10 dark:via-navy-900 dark:to-brand-500/5 border border-brand-500/20">

            <div className="flex items-center gap-2 mb-5">

              <div className="w-8 h-8 rounded-xl bg-brand-500/10 flex items-center justify-center">

                <TrendingUp className="w-4 h-4 text-brand-500" />

              </div>


              <div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">

                  What-If Analysis Result

                </h3>

                <p className="text-[11px] text-slate-400">

                  ML prediction comparison

                </p>

              </div>

            </div>


            {/* COMPARISON */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">


              {/* CURRENT */}

              <div className="p-4 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800">

                <div className="text-[11px] text-slate-400 font-semibold">

                  Current Value

                </div>

                <div className="text-xl font-black text-slate-900 dark:text-white mt-1">

                  {currentPrice !== null
                    ? `₹${currentPrice.toFixed(2)}L`
                    : '—'}

                </div>

              </div>


              {/* WHAT-IF */}

              <div className="p-4 rounded-xl bg-white dark:bg-navy-900 border border-brand-500/20">

                <div className="text-[11px] text-slate-400 font-semibold">

                  What-If Value

                </div>

                <div className="text-xl font-black text-brand-600 dark:text-brand-400 mt-1">

                  {whatIfPrice !== null
                    ? `₹${whatIfPrice.toFixed(2)}L`
                    : '—'}

                </div>

              </div>


              {/* DIFFERENCE */}

              <div className="p-4 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800">

                <div className="text-[11px] text-slate-400 font-semibold">

                  Estimated Change

                </div>


                <div
                  className={`text-xl font-black mt-1 ${
                    priceDifference !== null &&
                    priceDifference >= 0
                      ? 'text-emerald-500'
                      : 'text-red-500'
                  }`}
                >

                  {priceDifference !== null
                    ? `${
                        priceDifference >= 0
                          ? '+'
                          : ''
                      }₹${priceDifference.toFixed(
                        2
                      )}L`
                    : '—'}

                </div>

              </div>

            </div>


            {/* DETAILED COMPARISON */}

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">


              <div className="text-xs">

                <span className="text-slate-400">
                  Value Change
                </span>

                <p
                  className={`font-bold mt-1 ${
                    percentageDifference !== null &&
                    percentageDifference >= 0
                      ? 'text-emerald-500'
                      : 'text-red-500'
                  }`}
                >

                  {percentageDifference !== null
                    ? `${
                        percentageDifference >= 0
                          ? '+'
                          : ''
                      }${percentageDifference.toFixed(
                        2
                      )}%`
                    : '—'}

                </p>

              </div>


              <div className="text-xs">

                <span className="text-slate-400">
                  Current ₹/sq.ft
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">

                  {currentPricePerSqft !== null
                    ? `₹${currentPricePerSqft.toLocaleString(
                        'en-IN'
                      )}`
                    : '—'}

                </p>

              </div>


              <div className="text-xs">

                <span className="text-slate-400">
                  What-If ₹/sq.ft
                </span>

                <p className="font-bold text-slate-700 dark:text-slate-200 mt-1">

                  {whatIfPricePerSqft !== null
                    ? `₹${whatIfPricePerSqft.toLocaleString(
                        'en-IN'
                      )}`
                    : '—'}

                </p>

              </div>

            </div>


            {/* SCENARIO SUMMARY */}

            <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">

                <span className="font-semibold">
                  Scenario:
                </span>

                <span>
                  {location}
                </span>

                <ArrowRight className="w-3.5 h-3.5 text-brand-500" />

                <span className="font-bold text-brand-600 dark:text-brand-400">
                  {whatIfLocation}
                </span>

                <span className="text-slate-400">
                  •
                </span>

                <span>
                  {totalSqft} → {whatIfSqft} sq.ft
                </span>

                <span className="text-slate-400">
                  •
                </span>

                <span>
                  {bhk} → {whatIfBhk} BHK
                </span>

              </div>

            </div>


            {/* DISCLAIMER */}

            <p className="text-[10px] text-slate-400 mt-4">

              This simulation uses the same production Gradient Boosting
              valuation pipeline as the primary prediction. The result is
              a model-based scenario estimate, not a guaranteed market price.

            </p>

          </div>

        )}

      </div>

    </div>
  );
}


export default PredictorPage;