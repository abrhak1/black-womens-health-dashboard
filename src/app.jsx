const { useState, useMemo } = React;
const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LabelList, ReferenceLine } = Recharts;

/* ============================================================
   EDIT THESE TWO LINES: paste your profile links between the quotes.
   A button only appears on the About page when its link is filled in.
   ============================================================ */
const LINKEDIN_URL = "https://www.linkedin.com/in/abrha-kesetebrhan";
const GITHUB_URL = "https://github.com/abrhak1";

/* ============================================================
   DESIGN TOKENS
   ============================================================ */
const T = {
  ink: "#16242F",
  inkSoft: "#243746",
  paper: "#F5F6F1",
  paperDim: "#EBEDE5",
  paperCard: "#FFFFFF",
  line: "#DADFD5",
  lineDark: "#33475A",
  textMain: "#182A32",
  textMute: "#5B6E73",
  textOnInk: "#EDEFE9",
  textOnInkMute: "#9FB0B8",
  focus: "#A8355C",       // Black/African American women — reference group
  focusSoft: "#E9C3D1",
  focusPale: "#F6E6EC",
  white_: "#5C7FA0",      // White comparison group
  whiteSoft: "#D6E1EA",
  asian: "#C08F2E",       // Asian comparison group
  asianSoft: "#EFDBAA",
  other: "#5F8F68",       // Other / multiple-race comparison group
  otherSoft: "#CFE1D2",
};

const FONT_DISPLAY = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";
const FONT_BODY = "'Newsreader', Georgia, 'Times New Roman', serif";
const FONT_MONO = "'IBM Plex Mono', 'SFMono-Regular', Menlo, monospace";

/* ============================================================
   DATA — verified against 2024 NHIS Adult public-use file
   ============================================================ */
const GROUPS = {
  black: {
    key: "black", label: "Black/African American", short: "Black/AA",
    color: T.focus, soft: T.focusSoft, pale: T.focusPale, n: 1992,
    insured: 94.32, uninsured: 5.68, insuredN: 1876, uninsuredN: 113, insValidN: 1989,
    delayed: 8.16, delayedYesN: 160, delayedNoN: 1801, delayedValidN: 1961,
    needed: 8.22, neededYesN: 161, neededNoN: 1797, neededValidN: 1958,
    health: { Excellent: 16.52, "Very Good": 25.25, Good: 34.19, Fair: 19.13, Poor: 4.92 },
    healthN: { Excellent: 329, "Very Good": 503, Good: 681, Fair: 381, Poor: 98 },
    fairPoor: 24.05,
  },
  white: {
    key: "white", label: "White", short: "White",
    color: T.white_, soft: T.whiteSoft, pale: "#EEF3F7", n: 13043,
    insured: 95.54, uninsured: 4.46, insuredN: 12457, uninsuredN: 581, insValidN: 13038,
    delayed: 8.73, delayedYesN: 1131, delayedNoN: 11827, delayedValidN: 12958,
    needed: 7.09, neededYesN: 919, neededNoN: 12042, neededValidN: 12961,
    health: { Excellent: 19.75, "Very Good": 35.00, Good: 29.71, Fair: 12.23, Poor: 3.31 },
    healthN: { Excellent: 2575, "Very Good": 4563, Good: 3874, Fair: 1594, Poor: 432 },
    fairPoor: 15.54,
  },
  asian: {
    key: "asian", label: "Asian", short: "Asian",
    color: T.asian, soft: T.asianSoft, pale: "#F9F1DD", n: 1043,
    insured: 96.74, uninsured: 3.26, insuredN: 1009, uninsuredN: 34, insValidN: 1043,
    delayed: 4.36, delayedYesN: 45, delayedNoN: 988, delayedValidN: 1033,
    needed: 3.68, neededYesN: 38, neededNoN: 995, neededValidN: 1033,
    health: { Excellent: 22.91, "Very Good": 33.56, Good: 31.74, Fair: 8.72, Poor: 3.07 },
    healthN: { Excellent: 239, "Very Good": 350, Good: 331, Fair: 91, Poor: 32 },
    fairPoor: 11.79,
  },
  other: {
    key: "other", label: "Other/multiple-race", short: "Other/multi.",
    color: T.other, soft: T.otherSoft, pale: "#EAF2EA", n: 649,
    insured: 91.96, uninsured: 8.04, insuredN: 595, uninsuredN: 52, insValidN: 647,
    delayed: 13.47, delayedYesN: 87, delayedNoN: 559, delayedValidN: 646,
    needed: 12.87, neededYesN: 83, neededNoN: 562, neededValidN: 645,
    health: { Excellent: 15.59, "Very Good": 31.02, Good: 31.17, Fair: 15.12, Poor: 7.10 },
    healthN: { Excellent: 101, "Very Good": 201, Good: 202, Fair: 98, Poor: 46 },
    fairPoor: 22.22,
  },
};
const COMPARE_ORDER = ["white", "asian", "other"];
const HEALTH_LEVELS = ["Excellent", "Very Good", "Good", "Fair", "Poor"];

const AGE_DIST = [
  { bin: "18–24", n: 98 }, { bin: "25–34", n: 302 }, { bin: "35–44", n: 336 },
  { bin: "45–54", n: 311 }, { bin: "55–64", n: 349 }, { bin: "65–74", n: 320 },
  { bin: "75+", n: 276 },
];
const POV_DIST = [
  { bin: "Below poverty\n(<1.0)", n: 424 }, { bin: "1.0–1.99", n: 525 },
  { bin: "2.0–3.99", n: 564 }, { bin: "4.0+", n: 479 },
];

const METRICS = [
  { key: "insurance", label: "Insurance Coverage" },
  { key: "delayed", label: "Delayed Care (Cost)" },
  { key: "needed", label: "Unmet Needed Care" },
  { key: "health", label: "General Health Status" },
];

const fmt1 = (v) => v.toFixed(1).replace(/\.0$/, ".0");
const pp = (a, b) => {
  const d = a - b;
  const sign = d > 0 ? "+" : d < 0 ? "−" : "±";
  return `${sign}${Math.abs(d).toFixed(2)} pts`;
};

/* ============================================================
   SMALL UI PRIMITIVES
   ============================================================ */
const Eyebrow = ({ children }) => <div className="eyebrow">{children}</div>;

const KPI = ({ value, label, sub, color }) => (
  <div className="kpi-card">
    <div className="kpi-value" style={color ? { color } : undefined}>{value}</div>
    <div className="kpi-label">{label}</div>
    {sub && <div className="kpi-sub">{sub}</div>}
  </div>
);

const InsightCard = ({ children, tone = "focus" }) => (
  <div className={`insight-card tone-${tone}`}>
    <span className="insight-mark">✦</span>
    <p>{children}</p>
  </div>
);

const CustomTooltip = ({ active, payload, label, suffix = "%" }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tip">
      {label && <div className="chart-tip-label">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="chart-tip-row">
          <span className="chart-tip-dot" style={{ background: p.color || p.fill }} />
          <span className="chart-tip-name">{p.name}</span>
          <span className="chart-tip-val">{typeof p.value === "number" ? p.value.toFixed(2) : p.value}{suffix}</span>
        </div>
      ))}
    </div>
  );
};

/* ============================================================
   TAB: OVERVIEW
   ============================================================ */
function TabOverview({ go }) {
  const b = GROUPS.black;
  return (
    <div className="section">
      <div className="hero">
        <Eyebrow>2024 NHIS ADULT SURVEY · WOMEN & HEALTHCARE ACCESS</Eyebrow>
        <h1 className="hero-title">
          Health Disparities &amp; Healthcare Access:<br />Insurance Coverage and Cost Barriers Among <span className="hero-accent">Black/African American</span> Women
        </h1>
        <div className="hero-credit">By Abrha Kesetebrhan</div>
        <p className="hero-sub">
          An analysis of insurance coverage, cost-related barriers, and self-reported health,
          drawn from the 2024 CDC National Health Interview Survey (NHIS) Adult file — with
          a parallel look at how these patterns compare across racial groups.
        </p>
      </div>

      <div className="overview-grid">
        <div className="sample-card">
          <div className="sample-num">{b.n.toLocaleString()}</div>
          <div className="sample-label">Black/African American women<br />in the analysis sample</div>
          <p className="sample-note">
            Women respondents (<code>SEX_A</code> = 2) identifying as Black/African American
            (<code>RACEALLP_A</code> = 2) in the 2024 NHIS Adult public-use file.
          </p>
        </div>

        <div className="intro-card">
          <h3>Why look at this?</h3>
          <p>
            Health insurance is often treated as a stand-in for healthcare access — but coverage
            and access are not the same thing. This dashboard asks two connected questions:
            how did insurance and cost-related barriers appear among Black/African American women
            in 2024, and how did those patterns compare to women from other racial groups surveyed
            in the same year?
          </p>
          <button className="text-link" onClick={() => go("profile")}>
            Start with who was studied →
          </button>
        </div>
      </div>

      <div className="kpi-row">
        <KPI value={`${fmt1(b.insured)}%`} label="Insured" sub={`${b.insuredN.toLocaleString()} of ${b.insValidN.toLocaleString()}`} color={T.focus} />
        <KPI value={`${fmt1(b.delayed)}%`} label="Delayed care, cost" sub={`${b.delayedYesN} of ${b.delayedValidN.toLocaleString()}`} color={T.focus} />
        <KPI value={`${fmt1(b.needed)}%`} label="Went without needed care" sub={`${b.neededYesN} of ${b.neededValidN.toLocaleString()}`} color={T.focus} />
        <KPI value={`${fmt1(b.fairPoor)}%`} label="Fair or poor health" sub="self-reported" color={T.focus} />
      </div>

      <div className="overview-footer">
        <div className="footer-col">
          <h4>What this dashboard covers</h4>
          <ul className="checklist">
            <li>Who the Black/African American respondents were</li>
            <li>Insurance coverage and cost-related barriers to care</li>
            <li>Self-reported general health</li>
            <li>How each measure compares across four racial groups</li>
            <li>Key takeaways and study limitations</li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>How to read it</h4>
          <p className="mute">
            Every section pairs a plain-language finding with the underlying chart. The
            <b> Racial Comparison</b> tab is interactive — choose a comparison group and a
            measure, and the charts and statistics update together. All figures are
            unweighted counts and percentages from valid responses; see <b>Methodology</b> for caveats.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   TAB: BLACK/AA WOMEN — DEMOGRAPHIC PROFILE
   ============================================================ */
function TabProfile() {
  const maxAge = Math.max(...AGE_DIST.map((d) => d.n));
  return (
    <div className="section">
      <Eyebrow>POPULATION</Eyebrow>
      <h2 className="section-title">Who Was Included in the Analysis?</h2>
      <p className="section-lede">
        A demographic snapshot of the 1,992 Black/African American women surveyed —
        the population at the center of this dashboard.
      </p>

      <div className="kpi-row">
        <KPI value="1,992" label="Sample size" />
        <KPI value="52.7" label="Mean age" sub="median 53" />
        <KPI value="18–99" label="Age range" />
        <KPI value="2.88" label="Mean poverty ratio" sub="median 2.10" />
      </div>

      <div className="two-col">
        <div className="chart-card">
          <h3>Age Distribution</h3>
          <p className="chart-note">Number of respondents by age group</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={AGE_DIST} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid stroke={T.line} vertical={false} />
              <XAxis dataKey="bin" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={{ stroke: T.line }} tickLine={false} />
              <YAxis tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} width={40} />
              <Tooltip content={<CustomTooltip suffix=" respondents" />} cursor={{ fill: T.focusPale }} />
              <Bar dataKey="n" name="Respondents" radius={[4, 4, 0, 0]} maxBarSize={54}>
                {AGE_DIST.map((d, i) => (
                  <Cell key={i} fill={d.n === maxAge ? T.focus : T.focusSoft} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Household Income-to-Poverty Ratio</h3>
          <p className="chart-note">Ratio of family income to the federal poverty threshold</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={POV_DIST} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
              <CartesianGrid stroke={T.line} horizontal={false} />
              <XAxis type="number" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} />
              <YAxis dataKey="bin" type="category" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} width={110} />
              <Tooltip content={<CustomTooltip suffix=" respondents" />} cursor={{ fill: T.focusPale }} />
              <Bar dataKey="n" name="Respondents" radius={[0, 4, 4, 0]} fill={T.focus} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
          <p className="chart-foot">Mean ratio 2.88 · median 2.10 (a ratio of 1.0 marks the poverty line)</p>
        </div>
      </div>

      <InsightCard>
        The sample spans working-age and older adults fairly evenly, with the largest single
        group aged 55–64. Roughly one in five respondents lived below the poverty line, while
        about a quarter had incomes at least four times the poverty threshold.
      </InsightCard>
    </div>
  );
}

/* ============================================================
   TAB: HEALTHCARE ACCESS (Insurance + Cost barriers) — BAW only
   ============================================================ */
function TabAccess() {
  const b = GROUPS.black;
  const donutData = [
    { name: "Insured", value: b.insuredN },
    { name: "Uninsured", value: b.uninsuredN },
  ];
  const barrierData = [
    { name: "Delayed care\nbecause of cost", Yes: b.delayed, No: 100 - b.delayed, yesN: b.delayedYesN, noN: b.delayedNoN, validN: b.delayedValidN },
    { name: "Did not receive\nneeded care", Yes: b.needed, No: 100 - b.needed, yesN: b.neededYesN, noN: b.neededNoN, validN: b.neededValidN },
  ];

  return (
    <div className="section">
      <Eyebrow>HEALTHCARE ACCESS</Eyebrow>
      <h2 className="section-title">
        Most Black/African American Women Had Insurance,<br />but Coverage Was Not Universal
      </h2>

      <div className="two-col align-top">
        <div className="chart-card">
          <h3>Insurance Coverage</h3>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={64} outerRadius={92} paddingAngle={2} startAngle={90} endAngle={-270}>
                  <Cell fill={T.focus} />
                  <Cell fill={T.focusSoft} />
                </Pie>
                <Tooltip content={<CustomTooltip suffix="" />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <div className="donut-num">{fmt1(b.insured)}%</div>
              <div className="donut-label">insured</div>
            </div>
          </div>
          <div className="legend-row">
            <span><i style={{ background: T.focus }} /> Insured — {b.insuredN.toLocaleString()} ({fmt1(b.insured)}%)</span>
            <span><i style={{ background: T.focusSoft }} /> Uninsured — {b.uninsuredN} ({fmt1(b.uninsured)}%)</span>
          </div>
          <p className="chart-foot">Valid N = {b.insValidN.toLocaleString()} of {b.n.toLocaleString()} respondents</p>
        </div>

        <div className="chart-card">
          <h3>Cost-Related Barriers to Care</h3>
          <p className="chart-note">Share reporting each barrier in the past 12 months</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barrierData} layout="vertical" stackOffset="expand" margin={{ top: 8, right: 16, left: 8, bottom: 0 }} barGap={0}>
              <CartesianGrid stroke={T.line} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontFamily: FONT_MONO, fontSize: 10.5, fill: T.textMute }} axisLine={false} tickLine={false} width={120} />
              <Tooltip
                cursor={{ fill: T.focusPale }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="chart-tip">
                      <div className="chart-tip-row"><span className="chart-tip-dot" style={{ background: T.focus }} /><span className="chart-tip-name">Yes</span><span className="chart-tip-val">{fmt1(d.Yes)}% ({d.yesN})</span></div>
                      <div className="chart-tip-row"><span className="chart-tip-dot" style={{ background: T.focusSoft }} /><span className="chart-tip-name">No</span><span className="chart-tip-val">{fmt1(d.No)}% ({d.noN})</span></div>
                      <div className="chart-tip-foot">valid N = {d.validN.toLocaleString()}</div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="Yes" stackId="a" fill={T.focus} radius={[4, 0, 0, 4]} maxBarSize={40}>
                <LabelList dataKey="Yes" position="insideLeft" formatter={(v) => `${fmt1(v)}%`} fill="#fff" fontFamily={FONT_MONO} fontSize={11} />
              </Bar>
              <Bar dataKey="No" stackId="a" fill={T.focusSoft} radius={[0, 4, 4, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <InsightCard>
        94.3% of Black/African American women had health insurance — yet 8.2% still went
        without needed medical care, and 8.2% delayed care because of cost. Insurance
        coverage was high, but it did not fully protect respondents from cost-related
        barriers to care.
      </InsightCard>
    </div>
  );
}

/* ============================================================
   TAB: HEALTH STATUS (BAW only — deep dive)
   ============================================================ */
function TabHealth({ go }) {
  const b = GROUPS.black;
  const data = HEALTH_LEVELS.map((k) => ({ level: k, pct: b.health[k], n: b.healthN[k] }));
  return (
    <div className="section">
      <Eyebrow>SELF-REPORTED HEALTH</Eyebrow>
      <h2 className="section-title">How Black/African American Women Rated Their Health</h2>
      <p className="section-lede">
        Respondents rated their own general health on a five-point scale, from Excellent to Poor.
      </p>

      <div className="chart-card wide">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical" margin={{ top: 8, right: 40, left: 8, bottom: 0 }}>
            <CartesianGrid stroke={T.line} horizontal={false} />
            <XAxis type="number" domain={[0, 40]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} />
            <YAxis dataKey="level" type="category" tick={{ fontFamily: FONT_MONO, fontSize: 12, fill: T.textMain }} axisLine={false} tickLine={false} width={90} />
            <Tooltip content={<CustomTooltip suffix="%" />} cursor={{ fill: T.focusPale }} />
            <Bar dataKey="pct" name="Share of respondents" radius={[0, 4, 4, 0]} maxBarSize={34}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.level === "Fair" || d.level === "Poor" ? T.lineDark : T.focus} fillOpacity={d.level === "Fair" || d.level === "Poor" ? 1 : 1} />
              ))}
              <LabelList dataKey="pct" position="right" formatter={(v) => `${fmt1(v)}%`} fill={T.textMain} fontFamily={FONT_MONO} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="kpi-row four">
        {data.map((d) => (
          <KPI key={d.level} value={`${fmt1(d.pct)}%`} label={d.level} sub={`${d.n} respondents`} color={d.level === "Fair" || d.level === "Poor" ? T.lineDark : T.focus} />
        ))}
      </div>

      <InsightCard>
        Roughly three in four Black/African American women (76.0%) rated their health Good,
        Very Good, or Excellent. About 24.1% reported Fair or Poor health — a figure explored
        further, alongside other racial groups, in <button className="inline-link" onClick={() => go("comparison")}>Racial Comparison</button>.
      </InsightCard>
    </div>
  );
}

/* ============================================================
   TAB: RACIAL COMPARISON — the interactive centerpiece
   ============================================================ */
function TabComparison() {
  const [compareKey, setCompareKey] = useState("white");
  const [viewAll, setViewAll] = useState(false);
  const [metric, setMetric] = useState("insurance");

  const activeGroups = useMemo(() => {
    const list = viewAll ? ["black", ...COMPARE_ORDER] : ["black", compareKey];
    return list.map((k) => GROUPS[k]);
  }, [viewAll, compareKey]);

  const b = GROUPS.black;
  const cmp = GROUPS[compareKey];

  const diffs = useMemo(() => {
    const insDiff = b.insured - cmp.insured;
    const delDiff = b.delayed - cmp.delayed;
    const needDiff = b.needed - cmp.needed;
    const fpDiff = b.fairPoor - cmp.fairPoor;
    return { insDiff, delDiff, needDiff, fpDiff };
  }, [compareKey]);

  const simpleBarData = (field) =>
    activeGroups.map((g) => ({ name: g.short, value: g[field], color: g.color, n: g.n }));

  const insight = useMemo(() => {
    const items = [];
    const lowestIns = Object.values(GROUPS).reduce((a, c) => (c.insured < a.insured ? c : a));
    const highestIns = Object.values(GROUPS).reduce((a, c) => (c.insured > a.insured ? c : a));
    items.push(`Insurance coverage was high across all groups (91–97%), but ${lowestIns.label} women had the lowest coverage at ${fmt1(lowestIns.insured)}%, and ${highestIns.label} women the highest at ${fmt1(highestIns.insured)}%.`);
    const lowestDel = Object.values(GROUPS).reduce((a, c) => (c.delayed < a.delayed ? c : a));
    const highestDel = Object.values(GROUPS).reduce((a, c) => (c.delayed > a.delayed ? c : a));
    items.push(`${highestDel.label} women reported the highest rate of delayed care because of cost (${fmt1(highestDel.delayed)}%); ${lowestDel.label} women reported the lowest (${fmt1(lowestDel.delayed)}%).`);
    items.push(`Black/African American women reported Fair or Poor health at ${fmt1(b.fairPoor)}%, compared with ${fmt1(cmp.fairPoor)}% among ${cmp.label} women.`);
    return items;
  }, [compareKey]);

  return (
    <div className="section">
      <Eyebrow>INTERACTIVE</Eyebrow>
      <h2 className="section-title">Black/African American Women Compared With Other Racial Groups</h2>
      <p className="section-lede">
        Black/African American women are the reference group throughout. Choose who to compare
        them with, and which measure to explore.
      </p>

      <div className="control-bar">
        <div className="control-group">
          <label>Compare Black/African American women with</label>
          <div className="pill-row">
            {COMPARE_ORDER.map((k) => (
              <button
                key={k}
                className={`pill ${!viewAll && compareKey === k ? "active" : ""}`}
                style={!viewAll && compareKey === k ? { background: GROUPS[k].color, borderColor: GROUPS[k].color, color: "#fff" } : { borderColor: GROUPS[k].color, color: GROUPS[k].color }}
                onClick={() => { setCompareKey(k); setViewAll(false); }}
              >
                {GROUPS[k].label}
              </button>
            ))}
            <button className={`pill viewall ${viewAll ? "active" : ""}`} onClick={() => setViewAll(true)}>
              View All Groups
            </button>
          </div>
        </div>

        <div className="control-group">
          <label>Measure</label>
          <div className="pill-row">
            {METRICS.map((m) => (
              <button key={m.key} className={`pill metric ${metric === m.key ? "active" : ""}`} onClick={() => setMetric(m.key)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ---- Chart area, driven by metric ---- */}
      <div className="chart-card wide">
        {metric === "insurance" && (
          <>
            <h3>Insurance Coverage {viewAll ? "— All Groups" : `— vs. ${cmp.label}`}</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={simpleBarData("insured")} margin={{ top: 20, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={T.line} vertical={false} />
                <XAxis dataKey="name" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={{ stroke: T.line }} tickLine={false} />
                <YAxis domain={[80, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} width={44} />
                <Tooltip content={<CustomTooltip suffix="%" />} cursor={{ fill: T.paperDim }} />
                <Bar dataKey="value" name="Insured" radius={[6, 6, 0, 0]} maxBarSize={70}>
                  {simpleBarData("insured").map((d, i) => <Cell key={i} fill={d.color} />)}
                  <LabelList dataKey="value" position="top" formatter={(v) => `${fmt1(v)}%`} fill={T.textMain} fontFamily={FONT_MONO} fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {metric === "delayed" && (
          <>
            <h3>Delayed Medical Care Because of Cost {viewAll ? "— All Groups" : `— vs. ${cmp.label}`}</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={simpleBarData("delayed")} margin={{ top: 20, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={T.line} vertical={false} />
                <XAxis dataKey="name" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={{ stroke: T.line }} tickLine={false} />
                <YAxis domain={[0, 16]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<CustomTooltip suffix="%" />} cursor={{ fill: T.paperDim }} />
                <Bar dataKey="value" name="Delayed care" radius={[6, 6, 0, 0]} maxBarSize={70}>
                  {simpleBarData("delayed").map((d, i) => <Cell key={i} fill={d.color} />)}
                  <LabelList dataKey="value" position="top" formatter={(v) => `${fmt1(v)}%`} fill={T.textMain} fontFamily={FONT_MONO} fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {metric === "needed" && (
          <>
            <h3>Did Not Receive Needed Medical Care {viewAll ? "— All Groups" : `— vs. ${cmp.label}`}</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={simpleBarData("needed")} margin={{ top: 20, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={T.line} vertical={false} />
                <XAxis dataKey="name" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={{ stroke: T.line }} tickLine={false} />
                <YAxis domain={[0, 16]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<CustomTooltip suffix="%" />} cursor={{ fill: T.paperDim }} />
                <Bar dataKey="value" name="Unmet need" radius={[6, 6, 0, 0]} maxBarSize={70}>
                  {simpleBarData("needed").map((d, i) => <Cell key={i} fill={d.color} />)}
                  <LabelList dataKey="value" position="top" formatter={(v) => `${fmt1(v)}%`} fill={T.textMain} fontFamily={FONT_MONO} fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}

        {metric === "health" && (
          <>
            <h3>General Health Status {viewAll ? "— All Groups" : `— vs. ${cmp.label}`}</h3>
            <p className="chart-note">100% stacked — share reporting each health level</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={activeGroups.map((g) => ({ name: g.short, ...g.health }))}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke={T.line} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMute }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontFamily: FONT_MONO, fontSize: 11, fill: T.textMain }} axisLine={false} tickLine={false} width={72} />
                <Tooltip content={<CustomTooltip suffix="%" />} cursor={{ fill: T.paperDim }} />
                <Legend wrapperStyle={{ fontFamily: FONT_MONO, fontSize: 11 }} />
                <Bar dataKey="Excellent" stackId="h" fill={T.focus} maxBarSize={36} />
                <Bar dataKey="Very Good" stackId="h" fill="#C97C97" maxBarSize={36} />
                <Bar dataKey="Good" stackId="h" fill="#DDA9BC" maxBarSize={36} />
                <Bar dataKey="Fair" stackId="h" fill="#96A6AD" maxBarSize={36} />
                <Bar dataKey="Poor" stackId="h" fill={T.lineDark} radius={[0, 4, 4, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </>
        )}
      </div>

      {/* ---- Dynamic diff stats (only meaningful vs single group) ---- */}
      {!viewAll && (
        <div className="diff-row">
          <div className="diff-card">
            <span className="diff-label">Insurance</span>
            <span className="diff-nums">{fmt1(b.insured)}% <i>vs</i> {fmt1(cmp.insured)}%</span>
            <span className={`diff-pill ${diffs.insDiff >= 0 ? "up" : "down"}`}>{pp(b.insured, cmp.insured)}</span>
          </div>
          <div className="diff-card">
            <span className="diff-label">Delayed care</span>
            <span className="diff-nums">{fmt1(b.delayed)}% <i>vs</i> {fmt1(cmp.delayed)}%</span>
            <span className={`diff-pill ${diffs.delDiff >= 0 ? "up" : "down"}`}>{pp(b.delayed, cmp.delayed)}</span>
          </div>
          <div className="diff-card">
            <span className="diff-label">Needed care</span>
            <span className="diff-nums">{fmt1(b.needed)}% <i>vs</i> {fmt1(cmp.needed)}%</span>
            <span className={`diff-pill ${diffs.needDiff >= 0 ? "up" : "down"}`}>{pp(b.needed, cmp.needed)}</span>
          </div>
          <div className="diff-card">
            <span className="diff-label">Fair/Poor health</span>
            <span className="diff-nums">{fmt1(b.fairPoor)}% <i>vs</i> {fmt1(cmp.fairPoor)}%</span>
            <span className={`diff-pill ${diffs.fpDiff >= 0 ? "up" : "down"}`}>{pp(b.fairPoor, cmp.fairPoor)}</span>
          </div>
        </div>
      )}
      {!viewAll && (
        <p className="diff-caption">
          Positive values mean Black/African American women reported a higher rate than {cmp.label} women; negative values mean lower.
        </p>
      )}

      <div className="insight-stack">
        {insight.map((t, i) => <InsightCard key={i} tone={i === 2 ? "focus" : "neutral"}>{t}</InsightCard>)}
      </div>
    </div>
  );
}

/* ============================================================
   TAB: KEY TAKEAWAYS
   ============================================================ */
function TabTakeaways() {
  const items = [
    { t: "Insurance coverage was high across all racial groups", d: "Ranging from 91.96% to 96.74%, with no group falling below 90%." },
    { t: "Asian women had the highest insurance coverage", d: "96.74% — about 2.4 points above Black/African American women." },
    { t: "Other/multiple-race women had the lowest insurance coverage", d: "91.96% — the only group under 92%." },
    { t: "Asian women reported the lowest rate of delayed care due to cost", d: "4.36%, roughly half the rate seen among Black/African American women." },
    { t: "Other/multiple-race women reported the highest rate of delayed care", d: "13.47% — more than 5 points above Black/African American women." },
    { t: "Asian women reported the lowest rate of unmet needed care", d: "3.68%, the lowest of the four groups." },
    { t: "Other/multiple-race women reported the highest rate of unmet needed care", d: "12.87% — roughly 3.5x the Asian rate." },
    { t: "Black/African American women reported Fair or Poor health at 24.05%", d: "The highest rate among the four groups, ahead of Other/multiple-race (22.22%), White (15.54%), and Asian (11.79%) women." },
    { t: "Insurance coverage alone did not eliminate reported barriers to care", d: "Even the group with the highest coverage (Asian women) still reported cost-related barriers, and high coverage did not track neatly with fewer barriers or better self-reported health." },
  ];
  return (
    <div className="section">
      <Eyebrow>SYNTHESIS</Eyebrow>
      <h2 className="section-title">Key Takeaways</h2>
      <p className="section-lede">The strongest patterns across insurance, cost barriers, and self-reported health.</p>
      <div className="takeaway-grid">
        {items.map((it, i) => (
          <div className="takeaway-card" key={i}>
            <div className="takeaway-index">{String(i + 1).padStart(2, "0")}</div>
            <div>
              <h4>{it.t}</h4>
              <p>{it.d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   TAB: METHODOLOGY
   ============================================================ */
function Collapsible({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`collapsible ${open ? "open" : ""}`}>
      <button className="collapsible-head" onClick={() => setOpen((o) => !o)}>
        <span>{title}</span>
        <span className="collapsible-chevron">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="collapsible-body">{children}</div>}
    </div>
  );
}

function TabMethodology() {
  return (
    <div className="section">
      <Eyebrow>METHODOLOGY & CAVEATS</Eyebrow>
      <h2 className="section-title">How This Analysis Was Built</h2>
      <p className="section-lede">Expand each panel for details on the data, definitions, and limitations.</p>

      <div className="collapsible-stack">
        <Collapsible title="Dataset" defaultOpen>
          <p>The 2024 CDC National Health Interview Survey (NHIS), Adult public-use file — one
            adult per sampled household, interviewed throughout 2024.</p>
        </Collapsible>

        <Collapsible title="Population">
          <p>Women respondents only (<code>SEX_A</code> = 2), ages 18 and older.</p>
        </Collapsible>

        <Collapsible title="Race classification">
          <p>Race was drawn from <code>RACEALLP_A</code>:</p>
          <ul className="def-list">
            <li><b>Black/African American</b> — <code>RACEALLP_A</code> = 2</li>
            <li><b>White</b> — <code>RACEALLP_A</code> = 1</li>
            <li><b>Asian</b> — <code>RACEALLP_A</code> = 3</li>
            <li><b>Other/multiple-race</b> — <code>RACEALLP_A</code> = 4, 5, or 6</li>
          </ul>
        </Collapsible>

        <Collapsible title="Measures used">
          <ul className="def-list">
            <li><b>Insurance coverage</b> — <code>HICOV_A</code> (currently covered by any insurance)</li>
            <li><b>Delayed care due to cost</b> — <code>MEDDL12M_A</code> (past 12 months)</li>
            <li><b>Unmet needed care</b> — <code>MEDNG12M_A</code> (past 12 months)</li>
            <li><b>General health</b> — <code>PHSTAT_A</code> (self-reported, 5-point scale)</li>
          </ul>
        </Collapsible>

        <Collapsible title="Valid sample sizes vary by measure">
          <p>The overall Black/African American women sample contains 1,992 respondents, but
            valid responses vary by measure because some respondents have missing, refused,
            or "don't know" values.</p>
          <table className="n-table">
            <thead><tr><th>Measure</th><th>Valid N</th></tr></thead>
            <tbody>
              <tr><td>Insurance coverage</td><td>1,989</td></tr>
              <tr><td>Delayed care (cost)</td><td>1,961</td></tr>
              <tr><td>Needed care</td><td>1,958</td></tr>
            </tbody>
          </table>
          <p className="mute">The same pattern holds for the comparison groups — White, Asian,
            and Other/multiple-race women each have slightly different valid Ns per measure.</p>
        </Collapsible>

        <Collapsible title="Analytic approach & limitations">
          <ul className="def-list">
            <li>The analysis is <b>descriptive and unweighted</b> — sample weights were not applied.</li>
            <li>Percentages are based on valid responses for each measure, not the full sample.</li>
            <li>The racial comparison is descriptive only and <b>does not establish causation</b>.</li>
            <li>No significance testing was performed — differences between groups should
              <b> not</b> be described as statistically significant.</li>
            <li>"Other/multiple-race" combines several NHIS race categories and is not a single
              racial identity.</li>
          </ul>
        </Collapsible>
      </div>
    </div>
  );
}

/* ============================================================
   TAB: ABOUT
   ============================================================ */
function TabAbout() {
  return (
    <div className="section">
      <Eyebrow>ABOUT</Eyebrow>
      <h2 className="section-title">About This Project</h2>
      <p className="section-lede">
        An independent, descriptive analysis of healthcare access using public CDC survey data.
      </p>
      <div className="two-col align-top">
        <div className="chart-card">
          <h3>Created by Abrha Kesetebrhan</h3>
          <p className="about-text">
            This dashboard examines insurance coverage, cost-related barriers to medical care,
            and self-reported health among Black/African American women in the 2024 NHIS Adult
            dataset, and compares them with women from other racial groups.
          </p>
          {(LINKEDIN_URL || GITHUB_URL) && (
            <div className="about-links">
              {LINKEDIN_URL && <a className="about-btn" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn →</a>}
              {GITHUB_URL && <a className="about-btn" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub →</a>}
            </div>
          )}
        </div>
        <div className="chart-card">
          <h3>About the data</h3>
          <p className="about-text">
            Source: CDC National Health Interview Survey (NHIS), 2024 Adult dataset. Results are
            descriptive and unweighted, and they do not establish causation. See the
            Methodology tab for definitions and caveats.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   NAV / SHELL
   ============================================================ */
const TABS = [
  { key: "overview", label: "Overview" },
  { key: "profile", label: "Black/AA Women" },
  { key: "access", label: "Healthcare Access" },
  { key: "comparison", label: "Racial Comparison" },
  { key: "health", label: "Health Status" },
  { key: "takeaways", label: "Key Takeaways" },
  { key: "methodology", label: "Methodology" },
  { key: "about", label: "About" },
];

function App() {
  const [tab, setTab] = useState("overview");

  return (
    <div className="dash-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=IBM+Plex+Mono:wght@500;600&display=swap');

        .dash-root, .dash-root * { box-sizing: border-box; }
        .dash-root {
          font-family: ${FONT_BODY};
          background: ${T.paper};
          color: ${T.textMain};
          min-height: 100vh;
          width: 100%;
        }
        code { font-family: ${FONT_MONO}; font-size: 0.85em; background: ${T.paperDim}; padding: 1px 5px; border-radius: 4px; }

        /* ---------- Header / nav (folder-tab signature) ---------- */
        .dash-header { background: ${T.ink}; padding: 22px 28px 0; position: sticky; top: 0; z-index: 20; }
        .header-top { display:flex; align-items:baseline; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:18px; }
        .brand { font-family: ${FONT_DISPLAY}; font-weight:700; font-size:15px; letter-spacing:0.02em; color:${T.textOnInk}; }
        .brand span { color: ${T.focus}; }
        .brand-tag { font-family: ${FONT_MONO}; font-size:10.5px; letter-spacing:0.08em; color:${T.textOnInkMute}; text-transform:uppercase; }

        .tab-row { display:flex; gap:4px; overflow-x:auto; scrollbar-width:none; }
        .tab-row::-webkit-scrollbar{ display:none; }
        .tab-btn {
          font-family:${FONT_DISPLAY}; font-weight:600; font-size:13px; letter-spacing:0.01em;
          white-space:nowrap; padding:11px 18px; border:none; cursor:pointer;
          background: ${T.inkSoft}; color:${T.textOnInkMute};
          border-radius: 10px 10px 0 0; position:relative; top:1px;
          transition: background .15s ease, color .15s ease, transform .15s ease;
        }
        .tab-btn:hover { color:${T.textOnInk}; transform: translateY(-1px); }
        .tab-btn.active { background:${T.paper}; color:${T.textMain}; }
        .tab-dot { display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:7px; position:relative; top:-1px; }

        .dash-body { max-width: 1080px; margin: 0 auto; padding: 40px 28px 90px; }
        @media (max-width:720px){ .dash-body{ padding: 28px 16px 70px; } .dash-header{ padding: 16px 16px 0; } }

        /* ---------- Typography ---------- */
        .eyebrow { font-family:${FONT_MONO}; font-size:11px; letter-spacing:0.12em; color:${T.focus}; text-transform:uppercase; margin-bottom:10px; font-weight:600; }
        .section-title { font-family:${FONT_DISPLAY}; font-weight:700; font-size:clamp(22px,3.4vw,32px); line-height:1.15; margin:0 0 12px; color:${T.textMain}; }
        .section-lede { font-family:${FONT_BODY}; font-size:16.5px; color:${T.textMute}; max-width:640px; line-height:1.55; margin:0 0 28px; }
        .mute { color:${T.textMute}; }

        .hero { padding: 6px 0 34px; border-bottom:1px solid ${T.line}; margin-bottom:30px; }
        .hero-title { font-family:${FONT_DISPLAY}; font-weight:700; font-size:clamp(30px,5vw,46px); line-height:1.08; letter-spacing:-0.01em; margin:0 0 18px; }
        .hero-accent { color:${T.focus}; }
        .hero-credit { font-family:${FONT_MONO}; font-size:12.5px; font-weight:500; color:${T.textMute}; letter-spacing:0.03em; margin:0 0 18px; }
        .hero-sub { font-family:${FONT_BODY}; font-size:18px; line-height:1.6; color:${T.textMute}; max-width:600px; }

        .section { animation: fadeIn .35s ease; }
        @keyframes fadeIn { from{ opacity:0; transform:translateY(6px);} to{ opacity:1; transform:translateY(0);} }

        /* ---------- Overview specific ---------- */
        .overview-grid { display:grid; grid-template-columns: 1fr 1.4fr; gap:20px; margin-bottom:28px; }
        @media (max-width:720px){ .overview-grid{ grid-template-columns:1fr; } }
        .sample-card { background:${T.ink}; color:${T.textOnInk}; border-radius:16px; padding:28px; display:flex; flex-direction:column; justify-content:center; }
        .sample-num { font-family:${FONT_DISPLAY}; font-weight:700; font-size:56px; color:${T.focus}; line-height:1; }
        .sample-label { font-family:${FONT_DISPLAY}; font-size:14px; font-weight:600; margin-top:10px; color:${T.textOnInk}; }
        .sample-note { font-family:${FONT_BODY}; font-size:13.5px; color:${T.textOnInkMute}; margin-top:14px; line-height:1.5; }
        .sample-note code { background:${T.lineDark}; color:${T.textOnInk}; }

        .intro-card { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:16px; padding:28px; }
        .intro-card h3 { font-family:${FONT_DISPLAY}; font-size:16px; margin:0 0 10px; }
        .intro-card p { font-family:${FONT_BODY}; font-size:15.5px; line-height:1.6; color:${T.textMain}; margin:0 0 14px; }
        .text-link { font-family:${FONT_DISPLAY}; font-size:13px; font-weight:600; color:${T.focus}; background:none; border:none; cursor:pointer; padding:0; }
        .text-link:hover { text-decoration: underline; }

        .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:30px; }
        .kpi-row.four { grid-template-columns:repeat(5,1fr); }
        @media (max-width:720px){ .kpi-row, .kpi-row.four { grid-template-columns:repeat(2,1fr); } }
        .kpi-card { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:12px; padding:18px 16px; }
        .kpi-value { font-family:${FONT_MONO}; font-weight:600; font-size:26px; color:${T.textMain}; }
        .kpi-label { font-family:${FONT_DISPLAY}; font-size:12.5px; font-weight:600; color:${T.textMute}; margin-top:6px; }
        .kpi-sub { font-family:${FONT_MONO}; font-size:11px; color:${T.textMute}; opacity:0.8; margin-top:2px; }

        .overview-footer { display:grid; grid-template-columns:1fr 1fr; gap:26px; padding-top:26px; border-top:1px solid ${T.line}; }
        @media (max-width:720px){ .overview-footer{ grid-template-columns:1fr; } }
        .overview-footer h4 { font-family:${FONT_DISPLAY}; font-size:14px; margin:0 0 10px; }
        .checklist { list-style:none; padding:0; margin:0; font-family:${FONT_BODY}; font-size:15px; color:${T.textMain}; }
        .checklist li { padding:5px 0 5px 20px; position:relative; }
        .checklist li::before { content:"—"; position:absolute; left:0; color:${T.focus}; }

        /* ---------- Cards / charts ---------- */
        .two-col { display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:26px; }
        .two-col.align-top { align-items:start; }
        @media (max-width:820px){ .two-col{ grid-template-columns:1fr; } }
        .chart-card { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:16px; padding:22px 22px 18px; }
        .chart-card.wide { margin-bottom:22px; }
        .chart-card h3 { font-family:${FONT_DISPLAY}; font-size:16px; margin:0 0 4px; }
        .chart-note { font-family:${FONT_BODY}; font-size:13px; color:${T.textMute}; margin:0 0 10px; }
        .chart-foot { font-family:${FONT_MONO}; font-size:11px; color:${T.textMute}; margin-top:10px; text-align:center; }

        .donut-wrap { position:relative; }
        .donut-center { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); text-align:center; pointer-events:none; }
        .donut-num { font-family:${FONT_MONO}; font-weight:600; font-size:24px; color:${T.textMain}; }
        .donut-label { font-family:${FONT_DISPLAY}; font-size:11px; color:${T.textMute}; text-transform:uppercase; letter-spacing:0.06em; }
        .legend-row { display:flex; gap:18px; justify-content:center; flex-wrap:wrap; font-family:${FONT_MONO}; font-size:12px; margin-top:6px; color:${T.textMain}; }
        .legend-row i { display:inline-block; width:9px; height:9px; border-radius:2px; margin-right:6px; }

        .chart-tip { background:${T.ink}; color:${T.textOnInk}; padding:10px 12px; border-radius:8px; font-family:${FONT_MONO}; font-size:12px; box-shadow:0 8px 24px rgba(0,0,0,0.25); min-width:140px; }
        .chart-tip-label { font-family:${FONT_DISPLAY}; font-weight:600; margin-bottom:6px; }
        .chart-tip-row { display:flex; align-items:center; gap:6px; padding:2px 0; }
        .chart-tip-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
        .chart-tip-name { flex:1; color:${T.textOnInkMute}; }
        .chart-tip-val { font-weight:600; }
        .chart-tip-foot { margin-top:6px; padding-top:6px; border-top:1px solid ${T.lineDark}; color:${T.textOnInkMute}; font-size:10.5px; }

        /* ---------- Insight cards ---------- */
        .insight-stack { display:flex; flex-direction:column; gap:10px; }
        .insight-card { display:flex; gap:10px; align-items:flex-start; background:${T.focusPale}; border:1px solid ${T.focusSoft}; border-radius:12px; padding:14px 16px; }
        .insight-card.tone-neutral { background:${T.paperDim}; border-color:${T.line}; }
        .insight-mark { color:${T.focus}; font-size:14px; margin-top:2px; }
        .insight-card p { margin:0; font-family:${FONT_BODY}; font-size:15px; line-height:1.55; color:${T.textMain}; }
        .inline-link { background:none; border:none; padding:0; color:${T.focus}; font-family:${FONT_BODY}; font-size:15px; text-decoration:underline; cursor:pointer; }

        /* ---------- Comparison controls ---------- */
        .control-bar { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:16px; padding:20px 22px; margin-bottom:22px; display:flex; flex-direction:column; gap:16px; }
        .control-group label { display:block; font-family:${FONT_DISPLAY}; font-size:12px; font-weight:600; color:${T.textMute}; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:9px; }
        .pill-row { display:flex; flex-wrap:wrap; gap:8px; }
        .pill {
          font-family:${FONT_DISPLAY}; font-size:13px; font-weight:600; padding:8px 15px;
          border-radius:20px; border:1.5px solid ${T.line}; background:#fff; color:${T.textMain};
          cursor:pointer; transition: all .15s ease;
        }
        .pill:hover { transform: translateY(-1px); }
        .pill.metric { border-color:${T.line}; color:${T.textMute}; }
        .pill.metric.active { background:${T.ink}; border-color:${T.ink}; color:${T.textOnInk}; }
        .pill.viewall { border-style:dashed; color:${T.textMute}; }
        .pill.viewall.active { background:${T.lineDark}; border-color:${T.lineDark}; color:#fff; border-style:solid; }

        /* ---------- Diff stats ---------- */
        .diff-row { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:6px; }
        @media (max-width:720px){ .diff-row{ grid-template-columns:repeat(2,1fr); } }
        .diff-card { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:12px; padding:14px 16px; display:flex; flex-direction:column; gap:6px; }
        .diff-label { font-family:${FONT_DISPLAY}; font-size:12px; font-weight:600; color:${T.textMute}; }
        .diff-nums { font-family:${FONT_MONO}; font-size:13px; color:${T.textMain}; }
        .diff-nums i { font-style:normal; color:${T.textMute}; margin:0 3px; }
        .diff-pill { align-self:flex-start; font-family:${FONT_MONO}; font-size:12px; font-weight:600; padding:2px 9px; border-radius:12px; }
        .diff-pill.up { background:${T.focusPale}; color:${T.focus}; }
        .diff-pill.down { background:${T.otherSoft}; color:#3E6B48; }
        .diff-caption { font-family:${FONT_BODY}; font-size:12.5px; color:${T.textMute}; margin:8px 0 24px; }

        /* ---------- Takeaways ---------- */
        .takeaway-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        @media (max-width:720px){ .takeaway-grid{ grid-template-columns:1fr; } }
        .takeaway-card { background:${T.paperCard}; border:1px solid ${T.line}; border-radius:14px; padding:18px; display:flex; gap:14px; }
        .takeaway-index { font-family:${FONT_MONO}; font-size:13px; color:${T.focus}; font-weight:600; flex-shrink:0; }
        .takeaway-card h4 { font-family:${FONT_DISPLAY}; font-size:14.5px; margin:0 0 6px; line-height:1.35; }
        .takeaway-card p { font-family:${FONT_BODY}; font-size:14px; color:${T.textMute}; margin:0; line-height:1.5; }

        /* ---------- Methodology ---------- */
        .collapsible-stack { display:flex; flex-direction:column; gap:10px; }
        .collapsible { border:1px solid ${T.line}; border-radius:12px; background:${T.paperCard}; overflow:hidden; }
        .collapsible-head { width:100%; text-align:left; background:none; border:none; cursor:pointer; padding:16px 18px; display:flex; justify-content:space-between; align-items:center; font-family:${FONT_DISPLAY}; font-weight:600; font-size:14.5px; color:${T.textMain}; }
        .collapsible-chevron { font-family:${FONT_MONO}; color:${T.focus}; font-size:16px; }
        .collapsible-body { padding:0 18px 18px; font-family:${FONT_BODY}; font-size:14.5px; color:${T.textMain}; line-height:1.6; }
        .def-list { margin:8px 0 0; padding-left:18px; }
        .def-list li { margin-bottom:6px; }
        .n-table { width:100%; border-collapse:collapse; margin:10px 0; font-family:${FONT_MONO}; font-size:13px; }
        .n-table th, .n-table td { text-align:left; padding:7px 10px; border-bottom:1px solid ${T.line}; }
        .n-table th { color:${T.textMute}; font-weight:600; }

        .about-text { font-family:${FONT_BODY}; font-size:15px; line-height:1.6; color:${T.textMain}; margin:8px 0 14px; }
        .about-links { display:flex; gap:10px; flex-wrap:wrap; }
        .about-btn { font-family:${FONT_DISPLAY}; font-size:13px; font-weight:600; padding:9px 16px; border-radius:20px; background:${T.ink}; color:${T.textOnInk}; text-decoration:none; }
        .about-btn:hover { background:${T.focus}; }

        .dash-footer { text-align:center; font-family:${FONT_MONO}; font-size:11.5px; color:${T.textMute}; padding:18px 16px 26px; border-top:1px solid ${T.line}; max-width:1080px; margin:0 auto; }
      `}</style>

      <header className="dash-header">
        <div className="header-top">
          <div className="brand">NHIS 2024 <span>·</span> Women's Healthcare Access</div>
          <div className="brand-tag">Descriptive analysis · unweighted</div>
        </div>
        <nav className="tab-row">
          {TABS.map((t) => (
            <button key={t.key} className={`tab-btn ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
              {tab === t.key && <span className="tab-dot" style={{ background: T.focus }} />}
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="dash-body">
        {tab === "overview" && <TabOverview go={setTab} />}
        {tab === "profile" && <TabProfile />}
        {tab === "access" && <TabAccess />}
        {tab === "comparison" && <TabComparison />}
        {tab === "health" && <TabHealth go={setTab} />}
        {tab === "takeaways" && <TabTakeaways />}
        {tab === "methodology" && <TabMethodology />}
        {tab === "about" && <TabAbout />}
      </main>

      <footer className="dash-footer">
        Data Source: CDC National Health Interview Survey (NHIS), 2024 Adult dataset.
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
