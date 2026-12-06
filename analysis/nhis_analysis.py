"""
Reproduces every figure shown in the dashboard from the 2024 NHIS Adult public-use file.

Usage:
    python analysis/nhis_analysis.py path/to/adult24.csv

Output: prints a summary and writes analysis/results.json

Method notes
- Population: women (SEX_A == 2)
- Race groups from RACEALLP_A: 1 White, 2 Black/African American, 3 Asian, 4/5/6 Other/multiple-race
- Descriptive and UNWEIGHTED. Percentages use valid responses only for each measure
  (codes 7/8/9 = refused / not ascertained / don't know are excluded, never treated as zero).
- Insurance uses HICOV_A (1 = covered, 2 = not covered).
"""
import json
import sys
import pandas as pd

path = sys.argv[1] if len(sys.argv) > 1 else "adult24.csv"
df = pd.read_csv(path, usecols=["SEX_A", "RACEALLP_A", "AGEP_A", "POVRATTC_A",
                                 "HICOV_A", "MEDDL12M_A", "MEDNG12M_A", "PHSTAT_A"])
women = df[df["SEX_A"] == 2]

GROUPS = {
    "black": women[women["RACEALLP_A"] == 2],
    "white": women[women["RACEALLP_A"] == 1],
    "asian": women[women["RACEALLP_A"] == 3],
    "other": women[women["RACEALLP_A"].isin([4, 5, 6])],
}
HEALTH = {1: "Excellent", 2: "Very Good", 3: "Good", 4: "Fair", 5: "Poor"}


def yes_no(series, yes, no):
    y, n = int((series == yes).sum()), int((series == no).sum())
    return y, n, y + n


results = {}
for key, g in GROUPS.items():
    ins, unins, ins_valid = yes_no(g["HICOV_A"], 1, 2)
    dy, dn, dvalid = yes_no(g["MEDDL12M_A"], 1, 2)
    ny, nn, nvalid = yes_no(g["MEDNG12M_A"], 1, 2)
    hc = g["PHSTAT_A"].value_counts()
    hvalid = int(sum(hc.get(k, 0) for k in HEALTH))
    health_n = {v: int(hc.get(k, 0)) for k, v in HEALTH.items()}
    health_pct = {k: round(v / hvalid * 100, 2) for k, v in health_n.items()}
    results[key] = {
        "n": len(g),
        "insured": round(ins / ins_valid * 100, 2), "uninsured": round(unins / ins_valid * 100, 2),
        "insuredN": ins, "uninsuredN": unins, "insValidN": ins_valid,
        "delayed": round(dy / dvalid * 100, 2), "delayedYesN": dy, "delayedNoN": dn, "delayedValidN": dvalid,
        "needed": round(ny / nvalid * 100, 2), "neededYesN": ny, "neededNoN": nn, "neededValidN": nvalid,
        "health": health_pct, "healthN": health_n,
        "fairPoor": round((health_n["Fair"] + health_n["Poor"]) / hvalid * 100, 2),
    }

b = GROUPS["black"]
results["black_profile"] = {
    "age_mean": round(b["AGEP_A"].mean(), 2), "age_median": float(b["AGEP_A"].median()),
    "age_min": int(b["AGEP_A"].min()), "age_max": int(b["AGEP_A"].max()),
    "poverty_mean": round(b["POVRATTC_A"].mean(), 3), "poverty_median": round(b["POVRATTC_A"].median(), 3),
    "age_bins": b.assign(bin=pd.cut(b["AGEP_A"], [18, 25, 35, 45, 55, 65, 75, 100], right=False,
                                    labels=["18-24", "25-34", "35-44", "45-54", "55-64", "65-74", "75+"]))
                 ["bin"].value_counts().sort_index().astype(int).to_dict(),
    "poverty_bins": b.assign(bin=pd.cut(b["POVRATTC_A"], [0, 1, 2, 4, 11.01], right=False, include_lowest=True,
                                        labels=["<1.0", "1.0-1.99", "2.0-3.99", "4.0+"]))
                     ["bin"].value_counts().sort_index().astype(int).to_dict(),
}

with open("analysis/results.json", "w") as f:
    json.dump(results, f, indent=2)

for k in ["black", "white", "asian", "other"]:
    r = results[k]
    print(f"{k:6} n={r['n']:>6} insured={r['insured']}% delayed={r['delayed']}% "
          f"needed={r['needed']}% fair/poor={r['fairPoor']}%")
print("Black/AA profile:", {k: v for k, v in results["black_profile"].items() if "bins" not in k})
