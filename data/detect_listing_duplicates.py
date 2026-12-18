
import pandas as pd
import re
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")
df = pd.read_csv(FILE)

print("Total listings:", len(df))


# Normalize text for reliable comparisons
def normalize_text(value):
    if pd.isna(value):
        return ""
    return re.sub(r"\s+", " ", str(value)).strip().casefold()


# 1. Duplicate listing IDs
ids = df["listing_id"].apply(normalize_text)

duplicate_ids = df[
    ids.ne("") & ids.duplicated(keep=False)
]


# 2. Duplicate source URLs
urls = df["source_url"].apply(normalize_text)

duplicate_urls = df[
    urls.ne("") & urls.duplicated(keep=False)
]


# 3. Potential property duplicates
localities = df["locality"].apply(normalize_text)
projects = df["project_name"].apply(normalize_text)

comparison = pd.DataFrame({
    "locality": localities,
    "project_name": projects,
    "bhk": df["bhk"],
    "carpet_area_sqft": df["carpet_area_sqft"]
})

valid_project = (
    comparison["locality"].ne("")
    & comparison["project_name"].ne("")
)

potential_duplicates = df[
    valid_project
    & comparison.duplicated(
        keep=False
    )
]


# 4. Report results
print("\nDuplicate listing IDs:", len(duplicate_ids))
print("Duplicate source URLs:", len(duplicate_urls))
print("Potential property duplicates:", len(potential_duplicates))


if not duplicate_ids.empty:
    print("\nDuplicate ID records:")
    print(duplicate_ids[["listing_id", "locality"]].to_string(index=False))

if not duplicate_urls.empty:
    print("\nDuplicate URL records:")
    print(duplicate_urls[["listing_id", "source_url"]].to_string(index=False))

if not potential_duplicates.empty:
    print("\nPotential property duplicate records:")
    print(
        potential_duplicates[
            ["listing_id", "locality", "project_name", "bhk", "carpet_area_sqft"]
        ].to_string(index=False)
    )

if (
    duplicate_ids.empty
    and duplicate_urls.empty
    and potential_duplicates.empty
):
    print("\nNo duplicates detected.")
