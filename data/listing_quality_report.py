
import pandas as pd
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")

df = pd.read_csv(FILE)

print("\n========== ESTATELQ DATA QUALITY REPORT ==========\n")

# 1. Total records
print("Total listings:", len(df))

# 2. Verification status
print("\nVerification status:")
print(df["verification_status"].value_counts(dropna=False))

# 3. Locality-wise count
print("\nListings by locality:")
print(df["locality"].value_counts(dropna=False))

# 4. Missing values
print("\nMissing values:")
print(df.isnull().sum())

# 5. Price per sqft statistics
print("\nPrice per sqft statistics:")
print(df["price_per_sqft"].describe())

print("\n==================================================")
