
import subprocess
import sys

SCRIPTS = [
    "data/validate_asking_listings.py",
    "data/detect_listing_duplicates.py",
    "data/listing_quality_report.py"
]

print("\n========== ESTATELQ DATA PIPELINE ==========\n")

for script in SCRIPTS:
    print(f"\nRunning: {script}")
    print("-" * 50)

    result = subprocess.run(
        [sys.executable, script],
        capture_output=False
    )

    if result.returncode != 0:
        print(f"\nPIPELINE FAILED at {script}")
        sys.exit(result.returncode)

print("\n========== PIPELINE COMPLETED ==========")
