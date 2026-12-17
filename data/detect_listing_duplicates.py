
import pandas as pd
from pathlib import Path

FILE = Path("data/raw/pune_asking_listings.csv")
df = pd.read_csv(FILE)

print("Total listings:", len(df))

# 1. Duplicate listing IDs
duplicate_ids = df[
    df["listing_id"].duplicated(keep=False)
]

# 2. Duplicate source URLs
urls = df["source_url"].fillna("").astype(str).str.strip()

duplicate_urls = df[
    urls.ne("") & urls.duplicated(keep=False)
]

# 3. Potential property duplicates
project = df["project_name"].fillna("").astype(str).str.strip()

valid_project = project.ne("")

potential_duplicates = df[
    valid_project
    & df.duplicated(
        subset=["locality", "project_name", "bhk", "carpet_area_sqft"],
        keep=False
    )
]

print("\nDuplicate listing IDs:", len(duplicate_ids))
print("Duplicate source URLs:", len(duplicate_urls))
print("Potential property duplicates:", len(potential_duplicates))

if (
    duplicate_ids.empty
    and duplicate_urls.empty
    and potential_duplicates.empty
):
    print("\nNo duplicates detected.")

