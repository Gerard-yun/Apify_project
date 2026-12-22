# Universal E-Commerce Product, Price & Stock Scraper (MCP)

Monitor product prices, discounts, stock status, SKUs/GTINs, multi-variant offers, ratings, breadcrumbs, and store platforms across any online store (Shopify, WooCommerce, BigCommerce, Magento, Wix, Squarespace, or custom) using a multi-layer extraction engine (JSON-LD `Product` + Microdata `itemprop` + OpenGraph). Includes a built-in `targetMaxPrice` alert flag for MAP compliance and price-drop workflows.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Products | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Product scraped** (`product-scraped`) | `$0.0012` | **`$1.20`** | Charged per product page scraped |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can monitor **~4,100 product pages**.

---

## Input Example

```json
{
  "productUrls": [
    "https://web-scraping.dev/product/1",
    "https://web-scraping.dev/product/2"
  ],
  "targetMaxPrice": 0,
  "onlyInStock": false,
  "maxConcurrency": 10,
  "proxyConfiguration": { "useApifyProxy": true }
}
```

---

## Output Example (Verified Live Run)

```json
{
  "url": "https://web-scraping.dev/product/1",
  "domain": "web-scraping.dev",
  "platformDetected": "Custom / Other",
  "name": "Box of Chocolate Candy",
  "price": 9.99,
  "currency": "USD",
  "discountPct": 0,
  "isOnSale": false,
  "inStock": true,
  "stockStatus": "IN_STOCK",
  "offersCount": 1,
  "offersSummary": [{ "price": 9.99, "currency": "USD", "availability": "InStock" }],
  "hasSchemaProduct": true,
  "priceAlertTriggered": false
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

```json
{
  "mcpServers": {
    "apify-ecommerce-monitor": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server", "--actors", "gerard_yun/ecommerce-price-stock-monitor-mcp"],
      "env": { "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN" }
    }
  }
}
```

Source code: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-22-ecommerce-schema-scraper).
