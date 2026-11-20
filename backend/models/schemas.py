from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field


# --- ML Price Prediction Schemas ---
class PredictRequest(BaseModel):
    location: str = Field(..., example="Baner")
    area_type: str = Field(..., example="Super built-up  Area")
    availability: str = Field(
        default="Ready To Move",
        example="Ready To Move"
    )
    total_sqft: float = Field(..., ge=200, le=10000, example=1200)
    bhk: int = Field(..., ge=1, le=10, example=2)
    bath: int = Field(..., ge=1, le=10, example=2)
    balcony: int = Field(..., ge=0, le=5, example=1)


class PredictResponse(BaseModel):
    predicted_price: float
    currency: str = "Lakhs"
    price_per_sqft: float
    price_range: Dict[str, float]
    model_r2: float
    location: str
    historical_location_avg: Optional[float] = None
    valuation_verdict: str
    model_used: str


# --- Property Schemas ---
class NearbyAmenities(BaseModel):
    metro_station_km: Optional[float] = None
    it_park_km: Optional[float] = None
    top_school_km: Optional[float] = None
    hospital_km: Optional[float] = None
    shopping_mall_km: Optional[float] = None


class PropertyItem(BaseModel):
    id: str
    name: str
    title: str
    location: str
    total_sqft: int
    bhk: int
    bath: int
    balcony: int
    price: float
    price_per_sqft: int
    property_type: str
    expected_monthly_rent: int
    rental_yield: float
    investment_score: float
    risk_level: str
    risk_score: int
    risk_explanation: str
    location_score: float
    latitude: float
    longitude: float
    amenities: List[str]
    image_url: str
    possession_status: str
    age_years: int
    floor: int
    total_floors: int
    facing: str
    nearby_amenities: Optional[NearbyAmenities] = None
    ai_insight: str


# --- Recommendation Schemas ---
class RecommendRequest(BaseModel):
    budget_min: Optional[float] = Field(None, example=50.0)
    budget_max: Optional[float] = Field(None, example=120.0)
    preferred_locations: Optional[List[str]] = Field(
        default=[],
        example=["Baner", "Wakad"]
    )
    bhk: Optional[int] = Field(None, example=2)
    property_type: Optional[str] = Field(
        None,
        example="Apartment"
    )
    investment_purpose: str = Field(
        default="Rental Investment",
        example="Rental Investment"
    )  # 'Self-living' or 'Rental Investment' or 'Capital Growth'
    min_area: Optional[float] = Field(None, example=800)
    top_n: int = Field(default=6, ge=1, le=20)


class RecommendedPropertyItem(PropertyItem):
    similarity_score: float
    recommendation_reason: str


class RecommendResponse(BaseModel):
    total_recommended: int
    recommendations: List[RecommendedPropertyItem]


# --- Property Comparison Schemas ---
class CompareRequest(BaseModel):
    property_ids: List[str] = Field(..., min_length=2, max_length=4)


class CompareItemMetrics(BaseModel):
    id: str
    name: str
    location: str
    bhk: int
    area: str
    price: str
    price_per_sqft: str
    monthly_rent: str
    rental_yield: str
    roi_5yr: str
    investment_score: float
    location_score: float
    risk_level: str
    property_type: str
    possession: str
    amenities_count: int
    image_url: str


class CompareResponse(BaseModel):
    properties: List[CompareItemMetrics]
    best_value_property_id: str
    best_value_reason: str
    radar_comparison: Dict[str, Any]


# --- Investment Analytics Schemas ---
class InvestmentAnalysisRequest(BaseModel):
    property_price: float = Field(
        ...,
        example=85.0
    )  # in Lakhs

    monthly_rent: float = Field(
        ...,
        example=28000
    )  # in INR

    vacancy_rate_percent: float = Field(
        default=5.0,
        ge=0,
        le=50
    )  # % of rental income lost to vacancy

    down_payment_percent: float = Field(
        default=20.0,
        ge=0,
        le=100
    )

    loan_interest_rate: float = Field(
        default=8.5,
        ge=1,
        le=20
    )

    loan_tenure_years: int = Field(
        default=20,
        ge=1,
        le=30
    )

    holding_period_years: int = Field(
        default=5,
        ge=1,
        le=25
    )

    expected_appreciation_rate: float = Field(
        default=8.0,
        ge=0,
        le=30
    )  # % per year

    annual_maintenance_tax: Optional[float] = Field(
        default=24000
    )  # INR


class CashflowYear(BaseModel):
    year: int
    property_value: float
    annual_rent: float
    annual_emi: float
    net_cashflow: float
    equity_accumulated: float
    cumulative_profit: float


class InvestmentAnalysisResponse(BaseModel):
    purchase_price_lakhs: float
    down_payment_lakhs: float
    loan_amount_lakhs: float
    monthly_emi_inr: float
    annual_rental_income_inr: float
    gross_rental_yield_percent: float
    net_rental_yield_percent: float
    total_investment_equity_lakhs: float
    future_property_value_lakhs: float
    total_profit_lakhs: float
    estimated_roi_percent: float
    investment_risk_level: str
    risk_explanation: str
    yearly_projections: List[CashflowYear]


# --- Future Price Prediction Schemas ---
class FuturePriceRequest(BaseModel):
    current_price: float = Field(
        ...,
        example=85.0
    )  # in Lakhs

    annual_growth_rate: float = Field(
        default=8.5,
        example=8.5
    )  # %

    years_list: Optional[List[int]] = Field(
        default=[1, 3, 5, 10]
    )


class FuturePricePoint(BaseModel):
    years: int
    future_value: float  # in Lakhs
    capital_gain: float  # in Lakhs
    growth_multiplier: float


class FuturePriceResponse(BaseModel):
    current_price: float
    annual_growth_rate: float
    predictions: List[FuturePricePoint]
    conservative_5yr: float
    moderate_5yr: float
    aggressive_5yr: float
    formula_used: str


# --- Location Intelligence Schemas ---
class LocationScoreBreakdown(BaseModel):
    education: int
    healthcare: int
    transport: int
    employment: int
    retail: int
    safety: int
    investment_potential: int


class LocationItem(BaseModel):
    name: str
    overall_score: float
    avg_price_per_sqft: int
    historical_cagr_5yr: float
    rental_demand_index: int
    rental_yield_base: float
    lat: float
    lng: float
    description: str
    scores: LocationScoreBreakdown
    upcoming_infra: List[str]


# --- RAG Chatbot Schemas ---
class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str = Field(
        ...,
        example="Which location gives the best rental yield?"
    )

    history: Optional[List[ChatMessage]] = []


class CitationItem(BaseModel):
    id: str
    title: str
    category: str
    relevance_score: float

    # Evidence provenance
    source_type: str = "unknown"
    source_name: str = "unknown"
    evidence_status: str = "unknown"


class ChatResponse(BaseModel):
    answer: str
    citations: List[CitationItem]
    source: str