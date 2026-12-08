# US Treasury Interest Rates, Debt & Auctions API (MCP)

**Real-time US Treasury fiscal data for AI agents and quants. Get interest rates, debt holdings, and auction results with zero latency — just $0.005/start + $0.004/record.**

---

## 🚀 Why This API?

Stop scraping HTML. Stop fighting with unstable endpoints. This MCP delivers **clean, structured JSON** from the official US Treasury Fiscal Data API, built for speed and built for scale. Perfect for:

- **Macro quants** building yield curve models
- **Bond analysts** tracking auction demand
- **AI agents** that need live fiscal data without API key management

---

## ✨ Key Features

| Feature | Details |
|---------|---------|
| **Data Sets** | `avg_interest_rates`, `debt_to_penny`, `auctions` |
| **Update Frequency** | Official US Treasury fiscal data (daily auctions, monthly debt, quarterly rates) |
| **Response Format** | JSON (MCP-native) |
| **Latency** | Sub-100ms typical |
| **Pricing** | **$0.005/start** + **$0.004/record** — no monthly fees, no API keys |

---

## 🤖 MCP Use Case

**Query:** *"What was the highest yield at the last 10-year Treasury auction?"*

**Agent Response:**
```json
{
  "auction": {
    "cusip": "9128289Y",
    "type": "10-Year Note",
    "auction_date": "2026-11-15",
    "high_yield": 4.287,
    "bid_to_cover_ratio": 2.41,
    "awarded_amount": 27000000000
  }
}
```

**Perfect for:** AI trading agents, yield-curve dashboards, macro research bots.

---

## 📥 Input/Output JSON

### Input (MCP Call)
```json
{
  "tool": "us-treasury-fiscal-data-mcp",
  "dataset": "auctions",
  "limit": 10,
  "filters": {
    "security_type": "10-Year Note"
  }
}
```

### Output (Response)
```json
{
  "status": "success",
  "records": [
    {
      "auction_date": "2026-11-15",
      "security_type": "10-Year Note",
      "high_yield": 4.287,
      "bid_to_cover": 2.41
    }
  ],
  "record_count": 10,
  "cost": "$0.045"
}
```

---

## 💰 Pricing

| Model | Cost | What You Get |
|-------|------|--------------|
| **Start** | **$0.005** | First API call — test the waters |
| **Per Record** | **$0.004** | Every record after start |
| **Example:** 100 records | **$0.405** | 100 auctions or debt entries |
| **Example:** 1,000 records | **$4.005** | Full month of daily auction data |

**No subscriptions. No API keys. No rate limits.** Pay only for what you use.

---

## ❓ FAQ

**Q: Is this official US Treasury data?**  
A: Yes — we pull directly from the official Treasury Fiscal Data API and normalize it for MCP consumption.

**Q: Can I use this in production?**  
A: Absolutely. No rate limits, no key management, transparent pricing.

**Q: What datasets are available?**  
A: `avg_interest_rates`, `debt_to_penny`, `auctions` — more on request.

**Q: How do I get started?**  
A: Call the MCP endpoint. First request: $0.005. Every record after: $0.004.

---

**Start building →** Search for `us-treasury-fiscal-data-mcp` in your MCP registry.