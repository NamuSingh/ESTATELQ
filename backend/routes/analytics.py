
from fastapi import APIRouter, HTTPException

from ..models.schemas import (
    InvestmentAnalysisRequest,
    InvestmentAnalysisResponse,
    FuturePriceRequest,
    FuturePriceResponse,
)

from ..services.analytics_service import AnalyticsService


router = APIRouter(tags=["Investment Analytics"])


# =========================================================
# INVESTMENT ANALYSIS — ROI, RENTAL YIELD, AND EMI
# =========================================================

@router.post(
    "/investment-analysis",
    response_model=InvestmentAnalysisResponse,
)
def analyze_investment(req: InvestmentAnalysisRequest):
    """
    Calculate rental yields, net cash flow, loan EMI,
    future property value, and multi-year ROI.
    """
    try:
        result = AnalyticsService.calculate_investment_analysis(
            property_price_lakhs=req.property_price,
            monthly_rent_inr=req.monthly_rent,
            vacancy_rate_pct=req.vacancy_rate_percent,
            down_payment_pct=req.down_payment_percent,
            loan_interest_rate_pct=req.loan_interest_rate,
            loan_tenure_years=req.loan_tenure_years,
            holding_period_years=req.holding_period_years,
            expected_appreciation_pct=req.expected_appreciation_rate,
            annual_maintenance_tax_inr=(
                req.annual_maintenance_tax
                if req.annual_maintenance_tax is not None
                else 24000.0
            ),
        )

        return InvestmentAnalysisResponse(**result)

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Analytics error: {str(exc)}",
        ) from exc


# =========================================================
# FUTURE PROPERTY PRICE PROJECTION
# =========================================================

@router.post(
    "/future-price",
    response_model=FuturePriceResponse,
)
def predict_future_price(req: FuturePriceRequest):
    """
    Estimate future property values using compound growth.
    """
    try:
        result = AnalyticsService.predict_future_price(
            current_price_lakhs=req.current_price,
            annual_growth_rate_pct=req.annual_growth_rate,
            years_list=req.years_list or [1, 3, 5, 10],
        )

        current_price = float(req.current_price)

        predictions = []

        for year_key, future_value in result["projections"].items():
            years = int(year_key.replace("_yr", ""))

            predictions.append(
                {
                    "years": years,
                    "future_value": future_value,
                    "capital_gain": round(
                        future_value - current_price,
                        2,
                    ),
                    "growth_multiplier": round(
                        future_value / current_price,
                        4,
                    ),
                }
            )

        return FuturePriceResponse(
            current_price=current_price,
            annual_growth_rate=req.annual_growth_rate,
            predictions=predictions,
            conservative_5yr=result["conservative_5yr"],
            moderate_5yr=result["moderate_5yr"],
            aggressive_5yr=result["aggressive_5yr"],
            formula_used=(
                "Future Value = Present Value × "
                "(1 + Growth Rate / 100)^Years"
            ),
        )

    except HTTPException:
        raise

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Future price calculation error: {str(exc)}",
        ) from exc
