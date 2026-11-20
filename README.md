# ESTATELQ – AI-Powered Real Estate Investment Advisor

> **ESTATELQ** is a comprehensive full-stack AI platform that empowers property buyers, retail investors, and real estate funds to discover, evaluate, price, compare, and forecast residential properties using **Machine Learning, Retrieval-Augmented Generation (RAG), Geospatial GIS Maps, Cosine Similarity Recommendations, and Investment Compounding Analytics**.

---

## 🌟 Key Capabilities & Ecosystem

1. 🏠 **Machine Learning Property Valuation (`estateiq_price_model.joblib`)**:
   - Supervised multi-variable regression trained on **13,171 cleaned property records**, with a held-out test **$R^2 = 0.7074$** and **MAE of ₹35.25 Lakhs**.

- Compared Linear Regression, Decision Tree, Random Forest, and Gradient Boosting models, with Gradient Boosting selected for the production valuation pipeline.

- Computes estimated property value, price per sq.ft, an error-derived price range, and location benchmark comparisons.

2. 🤖 **ESTATELQ AI Advisor (RAG Chatbot)**:
   - Built on **FAISS vector indexing** and multi-source knowledge retrieval (micro-market trends, tax laws Section 24b/80C, Buy vs Rent algorithms, and live listings).
   - Generates institutional-grade advisory reports with citation grounding.

3. 💡 **Personalized Recommendation Matchmaker**:
   - Content-based filtering using **Scikit-Learn Cosine Similarity** across user budget, BHK, location, and objective (Rental Cashflow vs Capital Growth vs Self-Living).
   - Delivers custom natural language explanations for every matched property.

4. ⚖️ **Multi-Property Comparison & Best-Value Detection**:
   - Side-by-side benchmark of 2 to 4 properties with automatic **Best Value** detection.

5. 📈 **10-Year Compounding Analytics & Mortgage Simulator**:
   - Multi-year cashflow projections, loan amortization (EMI), gross/net rental yields, and future compounding curves ($FV = PV \cdot (1 + g)^t$).

6. 🗺️ **Geospatial Map Explorer**:
   - OpenStreetMap + Leaflet integration with color-coded investment pins and proximity layers (Metro Stations 🚇, IT Tech Parks 💼, International Schools 🏫, Multi-specialty Hospitals 🏥).

7. 🏙️ **Location Intelligence 360°**:
   - 0–100 radar scoring across 6 key pillars: Education, Healthcare, Transport, Employment, Retail, Safety, and 5-Year historical CAGR.

---

## 🏗️ Project Architecture

```text
ESTATELQ/
├── backend/
│   ├── main.py                      # FastAPI app entry point & CORS configuration
│   ├── routes/                      # REST API routes
│   │   ├── predict.py               # POST /predict
│   │   ├── recommend.py             # POST /recommend
│   │   ├── analytics.py             # POST /investment-analysis & POST /future-price
│   │   ├── compare.py               # POST /compare
│   │   ├── properties.py            # GET /properties & GET /properties/{id}
│   │   ├── locations.py             # GET /locations & GET /locations/{name}
│   │   ├── chat.py                  # POST /chat (RAG)
│   │   └── stats.py                 # GET /market-stats
│   ├── services/                    # Core business logic & AI models
│   │   ├── ml_service.py            #  Gradient Boosting inference engine
│   │   ├── recommendation_service.py# Cosine similarity vector matchmaker
│   │   ├── analytics_service.py     # Loan amortization & compounding formulas
│   │   └── location_service.py      # Multi-pillar scoring
│   ├── models/
│   │   └── schemas.py               # Pydantic request/response schemas
│   └── test_backend.py              # Automated backend test suite
│
├── ml/
│   ├── train_model.py               # Model training, comparison & evaluation
│   ├── estateiq_price_model.joblib  # Serialized production pipeline
│   └── estateiq_model_metrics.json   # Evaluation metrics (MAE, RMSE, R²)
│
├── rag/
│   ├── knowledge_base.py            # Curated investment guides, tax rules, and profiles
│   ├── embeddings.py                # Semantic text embedding engine
│   ├── vector_store.py              # FAISS vector store & similarity search
│   └── chatbot.py                   # RAG synthesis engine
│
├── data/
│   ├── generate_dataset.py          # Synthetic dataset generator
│   ├── properties.csv               # 350+ property dataset
│   ├── properties.json              # Structured JSON property listings
│   └── locations.json               # 12 location intelligence profiles
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                  # Main application & routing
│   │   ├── api/client.js            # REST API client
│   │   ├── components/              # Reusable UI components (Navbar, PropertyCard, Modals)
│   │   └── pages/                   # 10 dedicated pages
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Start the FastAPI Backend

```bash
cd backend
python main.py
```

> The API will start on **`http://127.0.0.1:8000`**. You can explore the interactive Swagger documentation at **`http://127.0.0.1:8000/docs`**.

### 2. Start the React Frontend

```bash
cd frontend
npm run dev
```

> The frontend application will be live at **`http://localhost:5173`**.

---

## 📡 REST API Reference

### 1. ML Property Price Prediction

`POST /predict`

```json
{
  "location": "Baner",
  "total_sqft": 1200,
  "bhk": 2,
  "bath": 2,
  "balcony": 1
}
```

**Response:**

```json
{
  "predicted_price": 97.08,
  "currency": "Lakhs",
  "price_per_sqft": 8090,
  "price_range": {
    "min_price": 86.42,
    "max_price": 107.74
  },
  "model_r2": 0.6872,
  "location": "Baner",
  "historical_location_avg": 8450,
  "valuation_verdict": "Attractive Value Deal (Priced below neighborhood average)",
  "model_used": "Gradient Boosting Regressor"
}
```

### 2. Personalized Recommendations

`POST /recommend`

```json
{
  "budget_min": 60,
  "budget_max": 120,
  "preferred_locations": ["Baner", "Wakad"],
  "bhk": 2,
  "investment_purpose": "Rental Investment",
  "top_n": 3
}
```

### 3. Investment & ROI Analytics

`POST /investment-analysis`

```json
{
  "property_price": 85.0,
  "monthly_rent": 28000,
  "down_payment_percent": 20.0,
  "loan_interest_rate": 8.5,
  "loan_tenure_years": 20,
  "holding_period_years": 5,
  "expected_appreciation_rate": 8.0
}
```

### 4. RAG AI Advisor Chat

`POST /chat`

```json
{
  "message": "Which location has the highest rental yield in Pune?",
  "history": []
}
```

---

## 📊 ML Model Evaluation Benchmark

| Model                           | MAE (Error)  | RMSE         | $R^2$ Score | Status                  |
| :------------------------------ | :----------- | :----------- | :---------- | :---------------------- |
| **Gradient Boosting Regressor** | **₹35.25 L** | **₹75.85 L** | **0.7074**  | **Production (Active)** |
| Random Forest Regressor         | ₹36.24 L     | ₹82.74 L     | 0.6518      | Evaluated               |
| Decision Tree Regressor         | ₹37.27 L     | ₹86.79 L     | 0.6169      | Baseline                |
| Linear Regression               | ₹42.19 L     | ₹89.55 L     | 0.5921      | Baseline                |

---

## 🛡️ License

Built with institutional real estate analytics standards for AI/ML engineering excellence.
