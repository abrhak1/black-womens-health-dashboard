# Health Disparities & Healthcare Access
### Insurance Coverage and Cost Barriers Among Black/African American Women

**By Abrha Kesetebrhan** · [LinkedIn](https://www.linkedin.com/in/abrha-kesetebrhan) · [GitHub](https://github.com/abrhak1)

**Live dashboard: https://abrha-black-womens-health-dashboard.netlify.app/**

![Dashboard thumbnail](assets/linkedin_thumbnail.png)

An interactive data dashboard built from the **2024 CDC National Health Interview Survey (NHIS) Adult dataset**. It examines insurance coverage, cost-related barriers to medical care, and self-reported health among 1,992 Black/African American women, and compares them with women from other racial groups.

## Research questions

1. How do insurance coverage and reported cost-related barriers to medical care appear among Black/African American women in the 2024 NHIS Adult dataset?
2. How do healthcare access, cost-related barriers, and self-reported health among Black/African American women compare with women from other racial groups?

Black/African American women are the reference group throughout. The racial comparison expands the project; it does not replace the original focus.

## What's in the dashboard

| Tab | What it shows |
|---|---|
| Overview | Research question, sample size, headline figures |
| Black/AA Women | Age distribution and income-to-poverty ratio of the sample |
| Healthcare Access | Insurance coverage, delayed care because of cost, unmet needed care |
| Racial Comparison | **Interactive:** pick a comparison group (or view all), pick a measure, see percentage-point differences update live |
| Health Status | Self-rated general health (Excellent to Poor) |
| Key Takeaways | The strongest patterns across measures |
| Methodology | Definitions, valid sample sizes, and limitations |
| About | Project and author links |

## Data and methods

- **Source:** CDC National Health Interview Survey (NHIS), 2024 Adult public-use file.
- **Population:** women respondents (`SEX_A` = 2).
- **Race groups** (`RACEALLP_A`): Black/African American = 2, White = 1, Asian = 3, Other/multiple-race = 4, 5, or 6.
- **Sample sizes:** Black/African American 1,992 · White 13,043 · Asian 1,043 · Other/multiple-race 649.
- **Measures:** insurance coverage (`HICOV_A`), delayed care because of cost (`MEDDL12M_A`), did not receive needed care (`MEDNG12M_A`), general health (`PHSTAT_A`).
- **Approach:** descriptive and **unweighted**. Percentages use valid responses for each measure; missing, refused, and "don't know" responses are excluded, never treated as zero, so valid Ns differ by measure.

### Limitations

- No sample weights were applied, so results describe the survey respondents, not the U.S. population.
- No significance testing was performed. Differences between groups should **not** be described as statistically significant.
- The comparisons are descriptive and do not establish causation.
- "Other/multiple-race" combines several NHIS categories and is not a single racial identity.

## Reproduce the numbers

The survey data is **not included** in this repository (the file is large). Download the 2024 Adult file from the [CDC NHIS site](https://www.cdc.gov/nchs/nhis/), place `adult24.csv` in the project folder, then:

```bash
pip install -r requirements.txt
python analysis/nhis_analysis.py adult24.csv
```

This prints a summary and writes `analysis/results.json`. Every value hard-coded in the dashboard was checked against this output (see [docs/verification.md](docs/verification.md)).

## Run or rebuild the dashboard

`index.html` is a complete, self-contained page. Open it in any browser (internet connection required to load the charting library and fonts from CDNs).

To edit and rebuild from source:

```bash
npm install
npm run build        # compiles src/app.jsx into index.html
```

## Repository structure

```
index.html                         The published dashboard
src/app.jsx                        Dashboard source (React + Recharts)
src/claude_artifact_version.jsx    The original Claude Artifact version of the dashboard
build/                             Build script and HTML template
analysis/nhis_analysis.py          Reproduces all figures from the CSV
analysis/results.json              Output of the analysis script
assets/                            Thumbnail image (PNG and SVG)
docs/                              Verification notes and LinkedIn project text
data/README.md                     Where to get the data
```

## Tools

Python (pandas) for the analysis · React and Recharts for the dashboard · hosted on Netlify. The dashboard was developed with assistance from Claude (Anthropic).

## Data source

CDC National Health Interview Survey (NHIS), 2024 Adult dataset.

## License

Code is released under the [MIT License](LICENSE). Survey data belongs to the CDC/NCHS and is not redistributed here.
