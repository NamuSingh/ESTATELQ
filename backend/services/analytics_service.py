import numpy as np

class AnalyticsService:
    @staticmethod
    def calculate_emi(principal_inr: float, annual_rate_pct: float, tenure_years: int) -> float:
        if principal_inr <= 0:
            return 0.0
        monthly_rate = (annual_rate_pct / 100.0) / 12.0
        months = tenure_years * 12
        if monthly_rate == 0:
            return principal_inr / months
        emi = (principal_inr * monthly_rate * ((1 + monthly_rate) ** months)) / (((1 + monthly_rate) ** months) - 1)
        return round(emi, 2)

    @staticmethod
    def calculate_investment_analysis(
        property_price_lakhs: float,
        monthly_rent_inr: float,
        down_payment_pct: float = 20.0,
        loan_interest_rate_pct: float = 8.5,
        loan_tenure_years: int = 20,
        holding_period_years: int = 5,
        expected_appreciation_pct: float = 8.0,
        annual_maintenance_tax_inr: float = 24000.0
    ) -> dict:
        total_price_inr = property_price_lakhs * 100000.0
        down_payment_inr = total_price_inr * (down_payment_pct / 100.0)
        loan_amount_inr = total_price_inr - down_payment_inr
        
        down_payment_lakhs = round(down_payment_inr / 100000.0, 2)
        loan_amount_lakhs = round(loan_amount_inr / 100000.0, 2)

        monthly_emi = AnalyticsService.calculate_emi(loan_amount_inr, loan_interest_rate_pct, loan_tenure_years)
        annual_emi = monthly_emi * 12.0
        
        annual_rental_income_inr = monthly_rent_inr * 12.0
        gross_rental_yield = round((annual_rental_income_inr / total_price_inr) * 100.0, 2)
        
        net_annual_rental = max(0.0, annual_rental_income_inr - annual_maintenance_tax_inr)
        net_rental_yield = round((net_annual_rental / total_price_inr) * 100.0, 2)

        # Multi-year projections
        yearly_projections = []
        cur_prop_val = total_price_inr
        cur_rent = annual_rental_income_inr
        cumulative_rent = 0.0
        cumulative_emi = 0.0
        
        monthly_rate = (loan_interest_rate_pct / 100.0) / 12.0
        outstanding_loan = loan_amount_inr

        for year in range(1, holding_period_years + 1):
            # Property appreciation
            cur_prop_val = cur_prop_val * (1.0 + expected_appreciation_pct / 100.0)
            
            # Rent with 4% annual escalation
            if year > 1:
                cur_rent = cur_rent * 1.04
            
            # Loan amortization for this year
            year_interest = 0.0
            year_principal = 0.0
            for _ in range(12):
                if outstanding_loan > 0:
                    interest_month = outstanding_loan * monthly_rate
                    principal_month = min(outstanding_loan, monthly_emi - interest_month)
                    outstanding_loan -= principal_month
                    year_interest += interest_month
                    year_principal += principal_month

            cumulative_rent += cur_rent
            cumulative_emi += annual_emi
            
            net_annual_cashflow = cur_rent - annual_emi - annual_maintenance_tax_inr
            equity_accumulated = cur_prop_val - max(0.0, outstanding_loan)
            
            # Cumulative profit = Capital gain + Net rent - Interest paid
            capital_gain = cur_prop_val - total_price_inr
            total_profit_to_date = capital_gain + cumulative_rent - cumulative_emi
            
            yearly_projections.append({
                "year": year,
                "property_value": round(cur_prop_val / 100000.0, 2),
                "annual_rent": round(cur_rent, 2),
                "annual_emi": round(annual_emi, 2),
                "net_cashflow": round(net_annual_cashflow, 2),
                "equity_accumulated": round(equity_accumulated / 100000.0, 2),
                "cumulative_profit": round(total_profit_to_date / 100000.0, 2)
            })

        final_proj = yearly_projections[-1] if yearly_projections else {}
        future_val_lakhs = final_proj.get("property_value", property_price_lakhs)
        
        total_equity_invested_inr = down_payment_inr + (annual_emi * holding_period_years)
        total_equity_invested_lakhs = round(total_equity_invested_inr / 100000.0, 2)
        
        total_profit_lakhs = final_proj.get("cumulative_profit", 0.0)
        
        # Overall ROI on invested down payment
        roi_percent = round((total_profit_lakhs / (down_payment_lakhs if down_payment_lakhs > 0 else property_price_lakhs)) * 100.0, 2)

        # Risk level determination
        if gross_rental_yield >= 4.2 and expected_appreciation_pct >= 7.0 and down_payment_pct >= 20:
            risk_level = "Low Risk"
            risk_expl = "Robust rental cashflow offsets mortgage interest; strong capital compounding expected."
        elif gross_rental_yield >= 3.3 or expected_appreciation_pct >= 5.5:
            risk_level = "Medium Risk"
            risk_expl = "Healthy baseline returns with moderate leverage sensitivity to interest rate fluctuations."
        else:
            risk_level = "High Risk"
            risk_expl = "Low rental yield relative to financing costs may require negative cashflow subsidization."

        return {
            "purchase_price_lakhs": property_price_lakhs,
            "down_payment_lakhs": down_payment_lakhs,
            "loan_amount_lakhs": loan_amount_lakhs,
            "monthly_emi_inr": monthly_emi,
            "annual_rental_income_inr": round(annual_rental_income_inr, 2),
            "gross_rental_yield_percent": gross_rental_yield,
            "net_rental_yield_percent": net_rental_yield,
            "total_investment_equity_lakhs": total_equity_invested_lakhs,
            "future_property_value_lakhs": future_val_lakhs,
            "total_profit_lakhs": total_profit_lakhs,
            "estimated_roi_percent": roi_percent,
            "investment_risk_level": risk_level,
            "risk_explanation": risk_expl,
            "yearly_projections": yearly_projections
        }

    @staticmethod
    def calculate_future_price(current_price_lakhs: float, annual_growth_rate: float, years_list: list = None) -> dict:
        if years_list is None:
            years_list = [1, 3, 5, 10]

        predictions = []
        for y in years_list:
            # Future Value = Present Value * (1 + g)^t
            fv = current_price_lakhs * ((1.0 + (annual_growth_rate / 100.0)) ** y)
            fv_round = round(fv, 2)
            gain = round(fv - current_price_lakhs, 2)
            multiplier = round(fv / current_price_lakhs, 2)
            predictions.append({
                "years": y,
                "future_value": fv_round,
                "capital_gain": gain,
                "growth_multiplier": multiplier
            })

        # 5-year scenarios
        cons_5yr = round(current_price_lakhs * ((1.0 + (max(2.0, annual_growth_rate - 2.5) / 100.0)) ** 5), 2)
        mod_5yr = round(current_price_lakhs * ((1.0 + (annual_growth_rate / 100.0)) ** 5), 2)
        agg_5yr = round(current_price_lakhs * ((1.0 + ((annual_growth_rate + 3.0) / 100.0)) ** 5), 2)

        return {
            "current_price": current_price_lakhs,
            "annual_growth_rate": annual_growth_rate,
            "predictions": predictions,
            "conservative_5yr": cons_5yr,
            "moderate_5yr": mod_5yr,
            "aggressive_5yr": agg_5yr,
            "formula_used": "FV = PV * (1 + r)^t"
        }
