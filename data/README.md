# Data

The 2024 NHIS Adult public-use file (`adult24.csv`, about 33 MB) is **not stored in this repository**.

1. Go to the CDC NHIS site: https://www.cdc.gov/nchs/nhis/
2. Open the 2024 NHIS data and documentation page and download the **Adult** file in CSV format.
3. Save it as `adult24.csv` in the project's root folder (it is git-ignored on purpose).
4. Run `python analysis/nhis_analysis.py adult24.csv`.

Variables used: `SEX_A`, `RACEALLP_A`, `AGEP_A`, `POVRATTC_A`, `HICOV_A`, `MEDDL12M_A`, `MEDNG12M_A`, `PHSTAT_A`.
