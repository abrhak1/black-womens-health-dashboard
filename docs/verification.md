# Accuracy verification

All figures hard-coded in the dashboard were compared against the output of `analysis/nhis_analysis.py` run on the 2024 NHIS Adult file.

**Result: 100 of 100 dashboard values matched** (counts, valid Ns, percentages, and health-category distributions for all four groups), plus the age and poverty-ratio bins.

## Black/African American women (n = 1,992)

| Measure | Value |
|---|---|
| Age | mean 52.72, median 53, range 18-99 |
| Poverty ratio | mean 2.88, median 2.095 |
| Delayed care because of cost | Yes 160, No 1,801 (valid N 1,961) |
| Did not receive needed care | Yes 161, No 1,797 (valid N 1,958) |
| General health | Excellent 329, Very Good 503, Good 681, Fair 381, Poor 98 |

## Insurance variable note

The dashboard measures coverage with `HICOV_A`: 1,876 covered and 113 not covered (valid N 1,989; 94.32% / 5.68%). A different file variable, `NOTCOV_A`, gives 1,860 covered and 123 not covered (valid N 1,983) for the same women. The two variables give different counts for the same women, and `HICOV_A` is the one used here.

## Rules followed

- No values were estimated or invented.
- Missing / refused / "don't know" responses were excluded from denominators, not treated as zero, and category totals were not forced to equal the full sample.
- No significance testing was performed, and no causal claims are made.
