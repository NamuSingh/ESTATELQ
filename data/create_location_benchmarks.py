import pandas as pd
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

input_path = BASE_DIR / "estateiq_pune_clean.csv"
output_path = BASE_DIR / "location_benchmarks.json"

# Load cleaned dataset
df = pd.read_csv(input_path)

# Create location-level benchmarks
benchmarks = (
    df.groupby("site_location")
      .agg(
          property_count=("price", "size"),
          avg_price_lakhs=("price", "mean"),
          median_price_lakhs=("price", "median"),
          avg_price_per_sqft=("price_per_sqft", "mean"),
          median_price_per_sqft=("price_per_sqft", "median"),
      )
      .round(2)
      .to_dict(orient="index")
)

# Save as JSON
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(benchmarks, f, indent=2)

print(f"Created: {output_path}")
print(f"Number of locations: {len(benchmarks)}")