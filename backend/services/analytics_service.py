import numpy as np


class AnalyticsService:

    # =========================================================
    # EMI CALCULATION
    # =========================================================

    @staticmethod
    def calculate_emi(
        principal_inr: float,
        annual_rate_pct: float,
        tenure_years: int
    ) -> float:
        """
        Calculate monthly EMI using the standard reducing-balance
        loan formula.
        """

        principal_inr = float(principal_inr)
        annual_rate_pct = float(annual_rate_pct)
        tenure_years = int(tenure_years)

        if principal_inr <= 0:
            return 0.0

        if tenure_years <= 0:
            return 0.0

        # Zero-interest case
        if annual_rate_pct <= 0:
            return principal_inr / (tenure_years * 12)

        monthly_rate = annual_rate_pct / 100 / 12
        total_payments = tenure_years * 12

        emi = (
            principal_inr
            * monthly_rate
            * (1 + monthly_rate) ** total_payments
            / (
                (1 + monthly_rate) ** total_payments - 1
            )
        )

        return float(emi)

    # =========================================================
    # INVESTMENT ANALYSIS
    # =========================================================

    @staticmethod
    def calculate_investment_analysis(
        property_price_lakhs: float,
        monthly_rent_inr: float,
        vacancy_rate_pct: float = 5.0,
        down_payment_pct: float = 20.0,
        loan_interest_rate_pct: float = 8.5,
        loan_tenure_years: int = 20,
        holding_period_years: int = 5,
        expected_appreciation_pct: float = 8.0,
        annual_maintenance_tax_inr: float = 24000.0
    ):
        """
        Multi-year real-estate investment analysis.

        Vacancy reduces realized rental income.
        Loan amortization is simulated month by month.
        ROI is calculated from the investor's net cash invested.
        """

        # -----------------------------------------------------
        # INPUT NORMALIZATION
        # -----------------------------------------------------

        property_price_lakhs = float(property_price_lakhs)
        monthly_rent_inr = float(monthly_rent_inr)
        vacancy_rate_pct = float(vacancy_rate_pct)
        down_payment_pct = float(down_payment_pct)
        loan_interest_rate_pct = float(loan_interest_rate_pct)
        loan_tenure_years = int(loan_tenure_years)
        holding_period_years = int(holding_period_years)
        expected_appreciation_pct = float(
            expected_appreciation_pct
        )
        annual_maintenance_tax_inr = float(
            annual_maintenance_tax_inr
        )

        # -----------------------------------------------------
        # VALIDATION
        # -----------------------------------------------------

        if property_price_lakhs <= 0:
            raise ValueError(
                "Property price must be greater than zero."
            )

        if monthly_rent_inr < 0:
            raise ValueError(
                "Monthly rent cannot be negative."
            )

        if not 0 <= vacancy_rate_pct <= 100:
            raise ValueError(
                "Vacancy rate must be between 0 and 100%."
            )

        if not 0 <= down_payment_pct <= 100:
            raise ValueError(
                "Down payment percentage must be between 0 and 100%."
            )

        if loan_tenure_years <= 0:
            raise ValueError(
                "Loan tenure must be greater than zero."
            )

        if holding_period_years <= 0:
            raise ValueError(
                "Holding period must be greater than zero."
            )

        if expected_appreciation_pct < -100:
            raise ValueError(
                "Appreciation rate cannot be below -100%."
            )

        # -----------------------------------------------------
        # PROPERTY AND LOAN
        # -----------------------------------------------------

        total_price_inr = property_price_lakhs * 100000

        down_payment_inr = (
            total_price_inr
            * down_payment_pct
            / 100
        )

        loan_amount_inr = (
            total_price_inr
            - down_payment_inr
        )

        loan_amount_lakhs = (
            loan_amount_inr / 100000
        )

        down_payment_lakhs = (
            down_payment_inr / 100000
        )

        monthly_emi_inr = AnalyticsService.calculate_emi(
            principal_inr=loan_amount_inr,
            annual_rate_pct=loan_interest_rate_pct,
            tenure_years=loan_tenure_years
        )

        # -----------------------------------------------------
        # VACANCY-ADJUSTED RENT
        # -----------------------------------------------------

        effective_monthly_rent_inr = (
            monthly_rent_inr
            * (1 - vacancy_rate_pct / 100)
        )

        effective_annual_rent_inr = (
            effective_monthly_rent_inr * 12
        )

        # -----------------------------------------------------
        # GROSS RENTAL YIELD
        # -----------------------------------------------------
        #
        # Gross yield uses the advertised/stated monthly rent.
        # -----------------------------------------------------

        gross_annual_rent_inr = (
            monthly_rent_inr * 12
        )

        gross_rental_yield_percent = (
            gross_annual_rent_inr
            / total_price_inr
            * 100
        )

        # -----------------------------------------------------
        # NET RENTAL YIELD
        # -----------------------------------------------------
        #
        # Net yield uses vacancy-adjusted rent after maintenance.
        # -----------------------------------------------------

        net_annual_rental_income_inr = max(
            0.0,
            effective_annual_rent_inr
            - annual_maintenance_tax_inr
        )

        net_rental_yield_percent = (
            net_annual_rental_income_inr
            / total_price_inr
            * 100
        )

        # -----------------------------------------------------
        # YEARLY SIMULATION STATE
        # -----------------------------------------------------

        current_property_value_inr = (
            total_price_inr
        )

        current_monthly_rent_inr = (
            effective_monthly_rent_inr
        )

        outstanding_loan_inr = (
            loan_amount_inr
        )

        cumulative_rent_inr = 0.0
        cumulative_emi_inr = 0.0
        cumulative_maintenance_inr = 0.0

        yearly_projections = []

        # -----------------------------------------------------
        # YEAR-BY-YEAR SIMULATION
        # -----------------------------------------------------

        for year in range(
            1,
            holding_period_years + 1
        ):

            # ---------------------------------------------
            # PROPERTY APPRECIATION
            # ---------------------------------------------

            current_property_value_inr *= (
                1 + expected_appreciation_pct / 100
            )

            # ---------------------------------------------
            # RENT GROWTH
            # ---------------------------------------------
            #
            # Existing assumption:
            # 4% annual rent growth.
            # Vacancy is already applied to the rent base.
            # ---------------------------------------------

            if year > 1:
                current_monthly_rent_inr *= 1.04

            annual_rent_inr = (
                current_monthly_rent_inr * 12
            )

            # ---------------------------------------------
            # MAINTENANCE
            # ---------------------------------------------

            annual_maintenance_inr = (
                annual_maintenance_tax_inr
            )

            # ---------------------------------------------
            # LOAN AMORTIZATION
            # ---------------------------------------------

            if (
                year <= loan_tenure_years
                and outstanding_loan_inr > 0
            ):

                annual_emi_inr = (
                    monthly_emi_inr * 12
                )

                monthly_rate = (
                    loan_interest_rate_pct
                    / 100
                    / 12
                )

                for _ in range(12):

                    if outstanding_loan_inr <= 0:
                        break

                    if loan_interest_rate_pct > 0:
                        monthly_interest = (
                            outstanding_loan_inr
                            * monthly_rate
                        )
                    else:
                        monthly_interest = 0.0

                    monthly_principal = (
                        monthly_emi_inr
                        - monthly_interest
                    )

                    monthly_principal = max(
                        0.0,
                        min(
                            monthly_principal,
                            outstanding_loan_inr
                        )
                    )

                    outstanding_loan_inr -= (
                        monthly_principal
                    )

                outstanding_loan_inr = max(
                    0.0,
                    outstanding_loan_inr
                )

            else:
                annual_emi_inr = 0.0

                # Loan is fully repaid once tenure ends.
                outstanding_loan_inr = 0.0

            # ---------------------------------------------
            # CUMULATIVE TOTALS
            # ---------------------------------------------

            cumulative_rent_inr += (
                annual_rent_inr
            )

            cumulative_emi_inr += (
                annual_emi_inr
            )

            cumulative_maintenance_inr += (
                annual_maintenance_inr
            )

            # ---------------------------------------------
            # NET CASH FLOW
            # ---------------------------------------------
            #
            # Annual rental income
            # - annual EMI
            # - maintenance
            # ---------------------------------------------

            net_cashflow_inr = (
                annual_rent_inr
                - annual_emi_inr
                - annual_maintenance_inr
            )

            # ---------------------------------------------
            # EQUITY
            # ---------------------------------------------

            equity_accumulated_inr = (
                current_property_value_inr
                - outstanding_loan_inr
            )

            # ---------------------------------------------
            # PROFIT TO DATE
            # ---------------------------------------------

            total_profit_inr = (
                equity_accumulated_inr
                + cumulative_rent_inr
                - cumulative_emi_inr
                - cumulative_maintenance_inr
                - down_payment_inr
            )

            # ---------------------------------------------
            # NET CASH INVESTED
            # ---------------------------------------------

            total_cash_invested_inr = (
                down_payment_inr
                + cumulative_emi_inr
                + cumulative_maintenance_inr
                - cumulative_rent_inr
            )

            total_cash_invested_inr = max(
                1.0,
                total_cash_invested_inr
            )

            # ---------------------------------------------
            # ROI TO DATE
            # ---------------------------------------------

            roi_percent = (
                total_profit_inr
                / total_cash_invested_inr
                * 100
            )

            # ---------------------------------------------
            # YEARLY PROJECTION
            # ---------------------------------------------

            yearly_projections.append(
                {
                    "year": year,

                    "property_value": round(
                        current_property_value_inr
                        / 100000,
                        2
                    ),

                    "annual_rent": round(
                        annual_rent_inr,
                        2
                    ),

                    "annual_emi": round(
                        annual_emi_inr,
                        2
                    ),

                    "annual_maintenance": round(
                        annual_maintenance_inr,
                        2
                    ),

                    "net_cashflow": round(
                        net_cashflow_inr,
                        2
                    ),

                    "outstanding_loan": round(
                        outstanding_loan_inr
                        / 100000,
                        2
                    ),

                    "equity_accumulated": round(
                        equity_accumulated_inr
                        / 100000,
                        2
                    ),

                    "cumulative_rent": round(
                        cumulative_rent_inr,
                        2
                    ),

                    "cumulative_profit": round(
                        total_profit_inr
                        / 100000,
                        2
                    ),

                    "roi_percent": round(
                        roi_percent,
                        2
                    )
                }
            )

        # -----------------------------------------------------
        # FINAL VALUES
        # -----------------------------------------------------

        future_property_value_lakhs = (
            current_property_value_inr
            / 100000
        )

        final_equity_inr = (
            current_property_value_inr
            - outstanding_loan_inr
        )

        total_profit_inr = (
    final_equity_inr
    + cumulative_rent_inr
    - cumulative_maintenance_inr
    - down_payment_inr
    - cumulative_emi_inr
)
        total_profit_lakhs = (
            total_profit_inr / 100000
        )

        # -----------------------------------------------------
        # TOTAL NET CASH INVESTED
        # -----------------------------------------------------

        total_cash_invested_inr = (
            down_payment_inr
            + cumulative_emi_inr
            + cumulative_maintenance_inr
            - cumulative_rent_inr
        )

        total_cash_invested_inr = max(
            1.0,
            total_cash_invested_inr
        )

        # -----------------------------------------------------
        # TOTAL INVESTMENT EQUITY
        # -----------------------------------------------------
        #
        # Down payment + actual EMI payments made.
        # This remains a useful capital-contribution metric.
        # -----------------------------------------------------

        total_investment_equity_lakhs = (
            (
                down_payment_inr
                + cumulative_emi_inr
            )
            / 100000
        )

        # -----------------------------------------------------
        # FINAL ROI
        # -----------------------------------------------------

        estimated_roi_percent = (
            total_profit_inr
            / total_cash_invested_inr
            * 100
        )

        # -----------------------------------------------------
        # RISK ASSESSMENT
        # -----------------------------------------------------

        if (
            net_rental_yield_percent >= 4.0
            and estimated_roi_percent >= 100
        ):

            investment_risk_level = (
                "Low Risk"
            )

            risk_explanation = (
                "The investment shows relatively strong "
                "rental income after vacancy and maintenance, "
                "combined with substantial projected equity "
                "growth. Actual returns remain sensitive to "
                "property appreciation, rental demand, "
                "financing costs, and vacancy."
            )

        elif (
            net_rental_yield_percent >= 2.5
            and estimated_roi_percent >= 50
        ):

            investment_risk_level = (
                "Medium Risk"
            )

            risk_explanation = (
                "The investment has a balanced projected "
                "return profile, but outcomes are sensitive "
                "to vacancy, rent growth, financing costs, "
                "maintenance, and future property appreciation."
            )

        else:

            investment_risk_level = (
                "High Risk"
            )

            risk_explanation = (
                "Projected returns are more sensitive to "
                "vacancy, financing costs, maintenance, "
                "and property appreciation assumptions."
            )

        # =====================================================
        # RESPONSE
        # =====================================================
        #
        # IMPORTANT:
        # The names below match the existing
        # InvestmentAnalysisResponse schema.
        # =====================================================

        return {

            # Existing schema field
            "purchase_price_lakhs": round(
                property_price_lakhs,
                2
            ),

            # Keep property-price alias used by the frontend
            "property_price_lakhs": round(
                property_price_lakhs,
                2
            ),

            "down_payment_lakhs": round(
                down_payment_lakhs,
                2
            ),

            "loan_amount_lakhs": round(
                loan_amount_lakhs,
                2
            ),

            "monthly_emi_inr": round(
                monthly_emi_inr,
                2
            ),

            # Existing schema field
            "annual_rental_income_inr": round(
                effective_annual_rent_inr,
                2
            ),

            "gross_rental_yield_percent": round(
                gross_rental_yield_percent,
                2
            ),

            "net_rental_yield_percent": round(
                net_rental_yield_percent,
                2
            ),

            "future_property_value_lakhs": round(
                future_property_value_lakhs,
                2
            ),

            "total_profit_lakhs": round(
                total_profit_lakhs,
                2
            ),

            # Existing schema field
            "roi_percent": round(
                estimated_roi_percent,
                2
            ),

            # Frontend currently uses this name
            "estimated_roi_percent": round(
                estimated_roi_percent,
                2
            ),

            # Existing schema field
            "total_investment_equity_lakhs": round(
                total_investment_equity_lakhs,
                2
            ),

            "investment_risk_level": (
                investment_risk_level
            ),

            "risk_explanation": (
                risk_explanation
            ),

            "yearly_projections": (
                yearly_projections
            )
        }

    # =========================================================
    # FUTURE PRICE ANALYSIS
    # =========================================================

    @staticmethod
    def predict_future_price(
        current_price_lakhs: float,
        annual_growth_rate_pct: float,
        years_list: list
    ):
        """
        Project future property values using compound growth.
        """

        current_price_lakhs = float(
            current_price_lakhs
        )

        annual_growth_rate_pct = float(
            annual_growth_rate_pct
        )

        if current_price_lakhs <= 0:
            raise ValueError(
                "Current property price must be greater than zero."
            )

        if not years_list:
            raise ValueError(
                "years_list cannot be empty."
            )

        projections = {}

        for years in years_list:

            years = int(years)

            future_price = (
                current_price_lakhs
                * (
                    1
                    + annual_growth_rate_pct / 100
                ) ** years
            )

            projections[
                f"{years}_yr"
            ] = round(
                future_price,
                2
            )

        # -----------------------------------------------------
        # SCENARIO RATES
        # -----------------------------------------------------

        conservative_rate = max(
            2.0,
            annual_growth_rate_pct - 2.5
        )

        moderate_rate = (
            annual_growth_rate_pct
        )

        aggressive_rate = (
            annual_growth_rate_pct + 3.0
        )

        # -----------------------------------------------------
        # 5-YEAR SCENARIOS
        # -----------------------------------------------------

        conservative_5yr = (
            current_price_lakhs
            * (
                1
                + conservative_rate / 100
            ) ** 5
        )

        moderate_5yr = (
            current_price_lakhs
            * (
                1
                + moderate_rate / 100
            ) ** 5
        )

        aggressive_5yr = (
            current_price_lakhs
            * (
                1
                + aggressive_rate / 100
            ) ** 5
        )

        return {

            "current_price_lakhs": round(
                current_price_lakhs,
                2
            ),

            "conservative_5yr": round(
                conservative_5yr,
                2
            ),

            "moderate_5yr": round(
                moderate_5yr,
                2
            ),

            "aggressive_5yr": round(
                aggressive_5yr,
                2
            ),

            "projections": projections
        }