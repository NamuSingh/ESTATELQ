from fastapi import APIRouter, HTTPException
from ..models.schemas import (
    InvestmentAnalysisRequest,
    InvestmentAnalysisResponse,
    FuturePriceRequest,
    FuturePriceResponse
)
from ..services.analytics_service import AnalyticsService

router = APIRouter(tags=["Investment Analytics"])

@router.post("/investment-analysis", response_model=InvestmentAnalysisResponse)
def analyze_investment(req: InvestmentAnalysisRequest):
    """
    Calculate rental yields, net cashflow, loan EMI, future value, and total multi-year ROI.
    """
    try:
        res = AnalyticsService.calculate_investment_analysis(
            property_price_lakhs=req.property_price,
            monthly_rent_inr=req.monthly_rent,
            down_payment_pct=req.down_payment_percent,
            loan_interest_rate_pct=req.loan_interest_rate,
            loan_tenure_years=req.loan_tenure_years,
            holding_period_years=req.holding_period_years,
            expected_appreciation_pct=req.expected_appreciation_rate,
            annual_maintenance_tax_inr=req.annual_maintenance_tax or 24000.0
        )
        return InvestmentAnalysisResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics error: {str(e)}")

@router.post("/future-price", response_model=FuturePriceResponse)
def predict_future_price(req: FuturePriceRequest):
    """
    Estimate future property values across 1, 3, 5, and 10-year horizons using compound growth formulas.
    """
    try:
        res = AnalyticsService.calculate_future_price(
            current_price_lakhs=req.current_price,
            annual_growth_rate=req.annual_growth_rate,
            years_list=req.years_list
        )
        return FuturePriceResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Future price calculation error: {str(e)}")
