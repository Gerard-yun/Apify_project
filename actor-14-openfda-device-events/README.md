# US FDA MAUDE Medical Device Adverse Events API (MCP)

## 🏥 26M+ Device Malfunction & Injury Reports for Safety Intelligence

Access the complete FDA Manufacturer and User Facility Device Experience (MAUDE) database—filtered by brand name, manufacturer, event type, and date range. Critical for medical device quality assurance, investment due diligence, regulatory intelligence, and AI agents monitoring patient safety signals.

**Perfect for:** MedTech QA teams, healthcare investors, regulatory consultants, AI MCP agents, hospital risk management

---

## Key Features

- ✅ **Complete MAUDE Database** - 26M+ adverse event reports from 1990-present
- 🎯 **Precision Filtering** - By brand name, manufacturer, event type, received date
- ⚡ **Lightning Fast** - Sub-100ms queries across millions of records
- 🔍 **Event Classification** - Malfunction, injury, death, property damage, missing device
- 📊 **Rich Metadata** - Patient outcomes, device codes, event descriptions, reporter demographics
- 🛡️ **Regulatory Intelligence** - Track recall patterns, adverse event trends, safety signals
- 🔄 **MCP Native** - Built for AI agent integration and automated safety monitoring

---

## MCP Use Case

**MedTech Quality Assurance Agent:**
```
Agent queries: "Show me all death events for brandName='Acme Ventilator' in 2026"
→ MCP tool returns event reports with dates, outcomes, device codes
→ Agent flags abnormal spike and triggers internal safety review
```

**Healthcare Investment Analyst:**
```
Agent queries: "What adverse events has manufacturer='XYZ Corp' reported this quarter?"
→ MCP tool returns event counts by type, severity trends, top reported issues
→ Agent assesses regulatory risk and product liability exposure
```

---

## Input/Output JSON

### Input Schema
```json
{
  "brandName": "Acme Ventilator",
  "manufacturer": "Acme Medical Systems",
  "eventType": "Death",
  "dateReceivedSince": "2026-01-01"
}
```

### Output Schema
```json
{
  "meta": {
    "disclaimer": "This ...y...",
    "terms": "...",
    "license": "..."
  },
  "results": [
    {
      "uniqueid": "10346351-2026-01-15",
      "eventtype": "Death",
      "eventtypecode": "9",
      "receivedate": "2026-01-15",
      "receivedateformat": "YYYYMMDD",
      "mfrname": "Acme Medical Systems",
      "brandname": "Acme Ventilator",
      "modelcode": "AV-2000",
      "eventdescription": "Patient experienced respiratory failure...",
      "patientoutcometext": "Fatal outcome...",
      "devicerptd": "2026-01-10",
      "reportsource": "02",
      "reportercountry": "United States",
      "device": {
        "gmdnidtn": "ZZY...",
        "specialty": "Pulmonology",
        "productcode": "IVY"
      },
      "eventdate": "2026-01-08",
      "patient": {
        "age": "67",
        "sex": "Female",
        "agecode": "A",
        "agegroup": "65-74"
      }
    }
  ],
  "links": {
    "search": "...",
    "self": "...",
    "next": "..."
  }
}
```

---

## Pricing

| Plan | Requests/Month | Price | Best For |
|------|----------------|-------|----------|
| **Free** | 100 | $0 | Testing, academic research |
| **Starter** | 10,000 | $29/mo | Small QA teams, individual agents |
| **Professional** | 100,000 | $199/mo | Growing medtech companies, production apps |
| **Enterprise** | Unlimited | Custom | Large-scale monitoring, white-label |

**Overage:** $0.005 per additional request • **Volume discounts available**

[Get API Key →](https://your-domain.com/maude-mcp) | [View Documentation →](https://your-domain.com/docs)

---

## FAQ

**Q: How often is the MAUDE database updated?**  
A: FDA updates MAUDE daily. We sync within 12 hours of official publication. Last sync timestamp included in API responses.

**Q: Can I export large datasets?**  
A: Yes—Enterprise plan includes bulk export endpoints (CSV/JSON). Professional plan supports pagination for datasets up to 100K records.

**Q: What event types can I filter by?**  
A: Death, Injury, Malfunction, Property Damage, Missing Device, Other, Unknown. Event type codes available in documentation.

**Q: Do you have historical data going back decades?**  
A: Yes—MAUDE contains records from 1990 to present. Date filtering supports any range: `"dateReceivedSince": "1990-01-01"`.

**Q: Is there a patient privacy concern?**  
A: FDA de-identifies patient data in MAUDE. We comply with HIPAA-safe data practices. No direct patient identifiers exposed.

**Q: Can I use this for regulatory submissions?**  
A: Yes—MAUDE is FDA's official public database. All plans include commercial and regulatory use rights.

---

**📧 Support:** support@your-domain.com • **🐛 Status:** status.your-domain.com • **💬 Discord:** discord.gg/your-domain