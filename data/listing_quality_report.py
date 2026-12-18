
import pandas as pd
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")

df = pd.read_csv(FILE)

print("\n========== ESTATELQ DATA QUALITY REPORT ==========\n")


# 1. Total records
total = len(df)
print("Total listings:", total)


if total == 0:
    print("\nNo listing records available.")
    print("\n==================================================")
    raise SystemExit(0)


# 2. Verification status
print("\nVerification status:")
status_counts = df["verification_status"].value_counts(dropna=False)
print(status_counts)

verified_count = (df["verification_status"] == "verified").sum()
verification_coverage = (verified_count / total) * 100

print(f"\nVerified listing coverage: {verification_coverage:.2f}%")


# 3. Locality-wise count
print("\nListings by locality:")
print(df["locality"].value_counts(dropna=False))


# 4. Price per sqft statistics
print("\nOverall price per sqft statistics:")
print(df["price_per_sqft"].describe())


# 5. Locality-wise asking price analysis
print("\nLocality-wise asking price per sqft:")

locality_prices = (
    df.groupby("locality")["price_per_sqft"]
    .agg(["count", "mean", "min", "max"])
    .round(2)
)

print(locality_prices)


# 6. Missing values and percentages
print("\nMissing values:")

missing_count = df.isnull().sum()
missing_percentage = (missing_count / total * 100).round(2)

missing_report = pd.DataFrame({
    "missing_count": missing_count,
    "missing_percentage": missing_percentage
})

print(missing_report)


# 7. Property type distribution
print("\nProperty type distribution:")
print(df["property_type"].value_counts(dropna=False))


# 8. BHK distribution
print("\nBHK distribution:")
print(df["bhk"].value_counts(dropna=False).sort_index())


print("\n==================================================")
print("Note: Asking prices are listing data, not confirmed transaction prices.")
print("Statistics are descriptive and depend on the collected sample.")
print("==================================================")
