# Shopify Store Spy — Products, Bestsellers, Prices & Apps (MCP)

> **Unlock Any Shopify Store's Secrets: Products, Prices, Bestsellers, and Installed Apps in Seconds**

Stop guessing what's driving your competitors' sales. **Shopify Store Spy** gives you complete visibility into any Shopify store's product catalog, real best-selling rankings, pricing strategies, and the marketing apps powering their growth — all via a single API call or AI agent integration.

---

## 🚀 Why Choose Shopify Store Spy?

**Dropshipping without blind spots.** Find winning products before competitors saturate them.  
**Competitive pricing intelligence.** Know exactly when rivals discount — and by how much.  
**App stack reconnaissance.** Discover the exact tools (Klaviyo, Yotpo, Recharge, etc.) that successful stores use to scale.  
**AI agent integration.** Built-in MCP server for Claude, Cursor, and n8n — automate competitive analysis at scale.  
**Pay-per-event pricing that won't break the bank.** $0.01/start + $0.005/product = **$5.01 per 1,000 products** — a fraction of the cost of Koala Inspector or ShopHunter.

---

## ✨ Key Features

### 🔍 Complete Product Catalog Extraction
- **Full catalog scraping** — every product, variant, and SKU from any Shopify store
- **Real-time stock status** — know what's selling out before competitors restock
- **Price history & discounts** — compare-at prices, discount %, sale alerts
- **Variant intelligence** — colors, sizes, inventory per SKU
- **Image extraction** — product photos, alt text, metadata

### 📊 Real Best-Selling Rankings
- **Scrapes `/collections/all?sort_by=best-selling`** — the same data Shopify exposes publicly
- **Identifies winning products** — see what actually sells, not just what's listed
- **Category analysis** — understand which products drive revenue vs. traffic

### 🛠️ Installed App Detection
- **Detects 18+ marketing apps** via theme scripts and resource hints:
  - **Email & SMS:** Klaviyo, Attentive, Postscript
  - **Reviews & UGC:** Yotpo, Judge.me, Loox, Stamped
  - **Subscriptions:** Recharge, Bold Subscriptions, Seal
  - **Analytics:** Triple Whale, Polar Analytics
  - **Support:** Gorgias, Zendesk
- **Know the stack competitors use** — reverse-engineer successful stores

### 🤖 MCP (Model Context Protocol) Integration
- **AI agent ready** — built-in MCP server for Claude, Cursor, n8n
- **Natural language queries** — "Find bestsellers in men's accessories under $50"
- **Automated workflows** — feed competitive intelligence into BI tools

### ⚡ Enterprise-Grade Infrastructure
- **Apify Proxy + gotScraping** — robust, rate-limit-aware scraping
- **Real-time data** — no stale databases
- **Structured JSON output** — ready for pipelines, dashboards, alerts

---

## 🎯 Use Cases

### For Dropshippers
**Find winning products before they saturate.**  
Scan competitor stores daily, identify trending products, monitor stock levels, and spot pricing opportunities. When a product starts selling out, you'll know first.

### For E-commerce Brand Owners
**Defend your market position.**  
Track competitor pricing changes in real-time. Detect when rivals launch new products or discount aggressively. Monitor app adoption — if a competitor installs Klaviyo or Recharge, they're scaling retention.

### For Competitive Pricing Teams
**Automate price monitoring.**  
Feed product/pricing data into your pricing engine. Alert when competitors undercut by more than X%. Track compare-at discount percentages across categories.

### For Shopify Agency Lead-Gen
**Qualify prospects with data.**  
Scan prospects' stores before sales calls. Show them exactly what competitors have that they don't. Pitch apps they're missing. "Your competitor uses Loox for reviews — you don't."

### For AI E-commerce Agents (MCP)
**Build autonomous competitive analysis workflows.**

```python
# Example: Query via Claude Desktop MCP
from anthropic import Anthropic

client = Anthropic()

response = client.beta.messages.create(
    model="claude-3-5-sonnet-20241022",
    max_tokens=4096,
    messages=[{
        "role": "user", 
        "content": "Use Shopify Store Spy to find best-selling products under $30 in athleisure category, then identify what review apps the top 3 stores use"
    }],
    tools=[{
        "type": "mcp",
        "server_url": "https://shopify-store-products-spy-mcp.apify.actor/mcp"
    }]
)
```

**n8n Automation:**  
Trigger → Shopify Store Spy → Filter products by price/stock → Alert via Slack → Update Google Sheets competitive tracker

---

## 📥 Input Schema

```json
{
  "storeUrl": "https://example-store.myshopify.com",
  "maxProducts": 1000,
  "sortBy": "best-selling",
  "includeVariants": true,
  "includeImages": true,
  "detectApps": true,
  "priceRange": {
    "min": null,
    "max": null
  },
  "categories": null
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `storeUrl` | string | ✅ | Shopify store URL (.myshopify.com or custom domain) |
| `maxProducts` | integer | ❌ | Max products to scrape (default: 1000) |
| `sortBy` | string | ❌ | `best-selling`, `price-ascending`, `price-descending`, or `newest` |
| `includeVariants` | boolean | ❌ | Include variant details (default: true) |
| `includeImages` | boolean | ❌ | Extract image URLs (default: true) |
| `detectApps` | boolean | ❌ | Detect installed apps (default: true) |
| `priceRange` | object | ❌ | Filter by price range (optional) |
| `categories` | array | ❌ | Filter by category tags (optional) |

---

## 📤 Output Schema

```json
{
  "store": {
    "url": "https://example-store.myshopify.com",
    "name": "Example Store",
    "productCount": 847,
    "scannedAt": "2026-12-11T22:30:00Z"
  },
  "products": [
    {
      "id": "7197385520185",
      "title": "Premium Cotton T-Shirt",
      "handle": "premium-cotton-t-shirt",
      "vendor": "Example Brand",
      "type": "T-Shirt",
      "price": 29.99,
      "compareAtPrice": 39.99,
      "discountPercentage": 25,
      "currency": "USD",
      "availability": "in_stock",
      "quantity": 142,
      "sku": "COT-TEE-BLK-M",
      "variants": [
        {
          "id": "43521830623289",
          "title": "Black / Medium",
          "sku": "COT-TEE-BLK-M",
          "price": 29.99,
          "compareAtPrice": 39.99,
          "available": true,
          "quantity": 67
        }
      ],
      "images": [
        "https://cdn.shopify.com/s/files/1/0000/0000/products/image1.jpg"
      ],
      "bestSellingRank": null,
      "tags": ["cotton", "unisex", "basic"]
    }
  ],
  "bestSellers": [
    {
      "productId": "7197385520185",
      "title": "Premium Cotton T-Shirt",
      "rank": 1,
      "soldCount": 1247
    }
  ],
  "detectedApps": [
    {
      "name": "Klaviyo",
      "category": "Email Marketing",
      "evidence": "klaviyo.js detected in script tags"
    },
    {
      "name": "Yotpo",
      "category": "Reviews & UGC",
      "evidence": "yotpo-social-reviews.min.js loaded"
    }
  ],
  "stats": {
    "totalProducts": 847,
    "inStock": 723,
    "outOfStock": 124,
    "onSale": 156,
    "avgPrice": 34.72,
    "medianPrice": 29.99
  }
}
```

---

## 💰 Pricing

**Pay-Per-Event Model** — Only pay for what you scrape.

| Event | Cost | Notes |
|-------|------|-------|
| **Actor Start** | $0.01 | One-time cost per run |
| **Per Product Scraped** | $0.005 | Charged per unique product ID |
| **Example: 1,000 products** | **$5.01** | $0.01 + (1000 × $0.005) |
| **Example: 10,000 products** | **$50.01** | Scales linearly |

### Cost Comparison

| Provider | 1K Products | 10K Products | Notes |
|----------|-------------|--------------|-------|
| **Shopify Store Spy** | **$5.01** | **$50.01** | Pay-per-event, no subscription |
| Koala Inspector | ~$49/month | ~$49/month | Unlimited scraping, but flat fee |
| ShopHunter | ~$99/month | ~$99/month | Monthly subscription |

**Break-even at ~20 products/month** — if you're scraping more than 20 products, you save money vs. subscriptions.

**Free Tier:** Apify provides $5 free credit to new users — scrape 1,000 products free.

---

## 🔧 API Usage

### cURL

```bash
curl -X POST https://api.apify.com/v2/acts/shopify-store-products-spy-mcp/runs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -d '{
    "storeUrl": "https://gymshark.com",
    "maxProducts": 500,
    "sortBy": "best-selling",
    "detectApps": true
  }'
```

### Python (apify-client)

```python
from apify_client import ApifyClient

client = ApifyClient("YOUR_API_TOKEN")

run_input = {
    "storeUrl": "https://allbirds.com",
    "maxProducts": 1000,
    "sortBy": "best-selling",
    "detectApps": True
}

run = client.actor("shopify-store-products-spy-mcp").call(run_input=run_input)

print(f"Run finished with status {run['status']}")
print(f"Dataset ID: {run['defaultDatasetId']}")

# Fetch results
dataset_client = client.dataset(run['defaultDatasetId'])
items = dataset_client.list_items().items

for item in items:
    print(item['title'], item['price'])
```

### Node.js

```javascript
const { ApifyClient } = require('apify-client');

const client = new ApifyClient({ token: 'YOUR_API_TOKEN' });

(async () => {
  const run = await client.actor('shopify-store-products-spy-mcp').call({
    storeUrl: 'https://example-store.myshopify.com',
    maxProducts: 500,
    sortBy: 'best-selling',
    detectApps: true
  });

  console.log(`Run finished: ${run.status}`);
  
  const { data: items } = await client.dataset(run.defaultDatasetId).listItems();
  items.forEach(item => console.log(item.title, item.price));
})();
```

---

## 🤖 MCP Server Setup

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "shopify-store-spy": {
      "command": "npx",
      "args": ["-y", "@apify/shopify-store-products-spy-mcp"]
    }
  }
}
```

Then ask Claude:  
*"Use Shopify Store Spy to find all best-selling products under $50 at gymshark.com and detect what email marketing apps they use"*

### Cursor / Windsurf

Add to `.cursor/mcp.json`:

```json
{
  "servers": {
    "shopify-store-spy": {
      "command": "npx",
      "args": ["-y", "@apify/shopify-store-products-spy-mcp"],
      "env": {
        "APIFY_TOKEN": "your_a…here"
      }
    }
  }
}
```

### n8n

1. Install MCP community node
2. Configure server: `https://shopify-store-products-spy-mcp.apify.actor/mcp`
3. Use in workflow: trigger → Shopify Store Spy → filter → action

---

## ❓ FAQ

**Q: Is this legal?**  
A: Yes. We scrape publicly available product data that Shopify exposes to any browser. We comply with robots.txt, respect rate limits, and never bypass authentication. Same data you'd see viewing the store yourself.

**Q: How accurate are best-seller rankings?**  
A: We scrape Shopify's own `/collections/all?sort_by=best-selling` endpoint — the same ranking the store displays publicly. Shopify calculates this based on actual sales velocity.

**Q: Can I scrape password-protected stores?**  
A: No. We only scrape public-facing product catalogs. Password-protected stores require authentication, which is out of scope.

**Q: What app detection is supported?**  
A: We detect 18+ apps including Klaviyo, Yotpo, Judge.me, Loox, Recharge, Gorgias, Attentive, Triple Whale, Bold, Postscript, Stamped, Okendo, and more. Detection is based on script tags, resource hints, and known app signatures.

**Q: Can I get historical price data?**  
A: Not yet. We scrape real-time pricing. For historical tracking, run this actor on a schedule (daily/weekly) and store the results yourself.

**Q: Do you offer bulk discounts?**  
A: Pay-per-event pricing scales linearly. No volume discounts, but also no subscription lock-in. Pay only for what you use.

**Q: How fast is scraping?**  
A: Typical run times: 500 products in ~30 seconds, 1,000 products in ~60 seconds. Depends on store size, network, and Shopify's rate limiting.

**Q: Can I filter by category or tag?**  
A: Yes. Use the `categories` input parameter to filter by Shopify product tags or collection handles.

**Q: What about international stores?**  
A: We support all Shopify stores globally. Currency, language, and regional pricing are preserved in output.

**Q: How do I cancel?**  
A: No subscription to cancel. Pay-per-event pricing means you only pay when you run the actor. No monthly commitment.

---

## 🆘 Support

- **Documentation:** [Apify Docs](https://docs.apify.com)
- **Issues:** GitHub Issues tab (if source is public)
- **Contact:** Via Apify profile messaging

---

## 📄 License

MIT License — use commercially, modify freely, attribution appreciated but not required.

---

## 🏷️ Keywords

`shopify scraping`, `shopify product data`, `competitor analysis`, `dropshipping research`, `price monitoring`, `bestseller tracking`, `shopify app detection`, `e commerce intelligence`, `product catalog scraping`, `shopify store analysis`, `MCP`, `AI agent`, `claude`, `cursor`, `n8n`, `competitive intelligence`, `shopify spy`, `product research`, `market analysis`

---

**Ready to unlock your competitors' playbook?**  
[🚀 Try Shopify Store Spy now](https://apify.com/shopify-store-products-spy-mcp) — First 1,000 products free with Apify's $5 credit.