# World Bank Global Macro Indicators API (MCP)

**Access GDP, CPI inflation, unemployment, and FDI for 200+ countries — structured JSON via MCP. $0.005/start + $0.003/observation. Built for macro analysts, consultants, and AI agents.**

---

## 🚀 Why This API?

World Bank data should not require 45 minutes of navigating country codes, indicator series, and format conversions. This MCP wraps the official World Bank v2 API into clean, queryable JSON — ready for dashboards, research papers, or AI agents that need global macro context in seconds.

Perfect for:

- **Macro analysts** comparing cross-country growth and inflation
- **Consultants** building emerging-market risk assessments
- **AI agents** that need real-time global indicators without auth complexity

---

## ✨ Key Features

| Feature | Details |
|---------|---------|
| **Coverage** | 200+ countries, 1960–present |
| **Indicators** | GDP, CPI inflation, unemployment, FDI inflows, and 1,000+ more |
| **API Version** | Official World Bank v2 |
| **Response Format** | JSON (MCP-native) |
| **Pricing** | **$0.005/start** + **$0.003/observation** — no monthly fees, no API keys |

---

## 🤖 MCP Use Case

**Query:** *"What was Vietnam's GDP growth and CPI inflation for 2020–2024?"*

**Agent Response:**
```json
{
  "country": "Vietnam",
  "indicator": ["NY.GDP.MKTP.KD.ZG", "FP.CPI.TOTL.ZG"],
  "observations": [
    {"year": 2020, "gdp_growth": 2.91, "cpi_inflation": 3.23},
    {"year": 2021, "gdp_growth": 2.58, "cpi_inflation": 1.84},
    {"year": 2022, "gdp_growth": 8.02, "cpi_inflation": 4.03},
    {"year": 2023, "gdp_growth": 5.05, "cpi_inflation": 3.25},
    {"year": 2024, "gdp_growth": 7.09, "cpi_inflation": 3.61}
  ]
}
```

**Perfect for:** Country risk models, macro dashboards, AI research assistants.

---

## 📥 Input/Output JSON

### Input (MCP Call)
```json
{
  "tool": "worldbank-macro-indicators-mcp",
  "country": "BRA",
  "indicators": ["NY.GDP.MKTP.KD.ZG", "FP.CPI.TOTL.ZG"],
  "start_year": 2019,
  "end_year": 2024
}
```

### Output (Response)
```json
{
  "status": "success",
  "country": "Brazil",
  "observations": [
    {"year": 2019, "gdp_growth": 1.11, "cpi_inflation": 4.31},
    {"year": 2020, "gdp_growth": -3.93, "cpi_inflation": 4.52},
    {"year": 2021, "gdp_growth": 5.27, "cpi_inflation": 10.06},
    {"year": 2022, "gdp_growth": 3.89, "cpi_inflation": 5.79},
    {"year": 2023, "gdp_growth": 2.94, "cpi_inflation": 4.62},
    {"year": 2024, "gdp_growth": 3.40, "cpi_inflation": 4.10}
  ],
  "observation_count": 12,
  "cost": "$0.041"
}
```

---

## 💰 Pricing

| Model | Cost | What You Get |
|-------|------|--------------|
| **Start** | **$0.005** | First API call — test instantly |
| **Per Observation** | **$0.003** | Every data point after start |
| **Example:** 50 observations | **$0.155** | One country × 2 indicators × 25 years |
| **Example:** 1,000 observations | **$3.005** | Full time series for a region |

**No subscriptions. No API keys. No rate limits.** Pay per observation — always.

---

## ❓ FAQ

**Q: Is this the official World Bank data?**  
A: Yes — powered by the World Bank v2 API with normalized, MCP-friendly output.

**Q: How many indicators are available?**  
A: 1,000+ World Bank indicators, including GDP, CPI, unemployment, FDI, trade, population, and more.

**Q: Can I query multiple countries at once?**  
A: Yes — batch requests return combined observation arrays. Pricing remains per-observation.

**Q: How do I get started?**  
A: Call the MCP endpoint. First request: $0.005. Every observation after: $0.003.

---

**Start building →** Search for `worldbank-macro-indicators-mcp` in your MCP registry.