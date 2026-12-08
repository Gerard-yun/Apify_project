# NOAA US Severe Weather & Disaster Alerts API (MCP)

## 🌩️ Real-Time Weather Threat Intelligence for Critical Decision-Making

Access official NOAA active weather alerts across the United States—filtered by state, severity, and event type. Built for logistics planning, insurance risk assessment, energy trading, and AI agents requiring immediate severe weather intelligence.

**Perfect for:** Logistics companies, insurers, energy traders, AI MCP agents, emergency management teams

---

## Key Features

- ✅ **Live NOAA Data** - Official weather.gov active alerts updated in real-time
- 🎯 **Precise Filtering** - By state code, severity (Extreme/Severe/Moderate/Minor/Unknown), event keyword
- ⚡ **Sub-10ms Response** - Optimized edge caching for instant alert retrieval
- 🔔 **Geographic Precision** - County-level detail with coordinates and polygons
- 📊 **Rich Metadata** - Onset/expiration times, urgency, certainty, affected areas
- 🛡️ **Disaster-Ready** - Tornado warnings, flash flood emergencies, hurricane tracking, winter storms
- 🔄 **MCP Native** - Built for AI agent integration and automated decision systems

---

## MCP Use Case

**AI Weather Monitoring Agent:**
```
Agent queries: "Show me all tornado warnings in Texas with severity Extreme"
→ MCP tool returns filtered alerts with county lists, onset times, affected regions
→ Agent auto-notifies logistics clients about route disruptions
```

**Insurance Risk Engine:**
```
Agent queries: "What severe weather alerts are active in Florida this hour?"
→ MCP tool returns event types, severity, expiration times
→ Agent triggers automatic claim review and customer notifications
```

---

## Input/Output JSON

### Input Schema
```json
{
  "state": "TX",
  "severity": "Extreme",
  "eventKeyword": "tornado"
}
```

### Output Schema
```json
{
  "@context": ["https://raw.githubusercontent.com/..." ],
  "id": "urn:oid:2.16.840.1.114116.1.20261209001532",
  "severity": "Extreme",
  "certainty": "Observed",
  "urgency": "Immediate",
  "event": "Tornado Warning",
  "sender": "NWS Fort Worth",
  "sent": "2026-12-09T00:15:32-06:00",
  "effective": "2026-12-09T00:15:00-06:00",
  "onset": "2026-12-09T00:15:00-06:00",
  "expires": "2026-12-09T01:00:00-06:00",
  "ends": "2026-12-09T01:00:00-06:00",
  "status": "Actual",
  "msgType": "Alert",
  "scope": "Public",
  "areaDesc": "Dallas, Tarrant, Collin",
  "geocode": {
    "SAME": ["048113", "048439", "048085"]
  },
  "area": {
    "geography": {...},
    "polygon": [...]
  },
  "information": [...]
}
```

---

## Pricing

| Plan | Requests/Month | Price | Best For |
|------|----------------|-------|----------|
| **Free** | 100 | $0 | Testing, personal projects |
| **Starter** | 10,000 | $29/mo | Small businesses, individual agents |
| **Professional** | 100,000 | $199/mo | Growing teams, production apps |
| **Enterprise** | Unlimited | Custom | Large-scale deployments, white-label |

**Overage:** $0.005 per additional request • **Volume discounts available**

[Get API Key →](https://your-domain.com/noaa-mcp) | [View Documentation →](https://your-domain.com/docs)

---

## FAQ

**Q: How current are the alerts?**  
A: Alerts refresh every 2-5 minutes from official NOAA feeds. Typical latency: <30 seconds from publication to availability.

**Q: Can I filter by multiple states?**  
A: Yes—send comma-separated state codes: `"state": "TX,OK,AR"`. Max 10 states per request.

**Q: What is the SLA?**  
A: Professional plans include 99.9% uptime SLA with <100ms p95 response time. Enterprise offers 99.99%.

**Q: Do you cache responses?**  
A: Yes—edge caches for 60 seconds by default to prevent redundant calls during rapid-fire queries. Cache TTL configurable.

**Q: Is there rate limiting?**  
A: Free tier: 1 req/sec. Starter: 5 req/sec. Professional: 20 req/sec. Enterprise: custom limits.

**Q: Can I use this for commercial applications?**  
A: Yes— NOAA data is public domain. All pricing plans include commercial use rights.

---

**📧 Support:** support@your-domain.com • **🐛 Status:** status.your-domain.com • **💬 Discord:** discord.gg/your-domain