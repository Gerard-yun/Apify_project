# Shopify Store Spy — Products, Bestsellers, Prices & Apps (MCP)

Extract full Shopify store catalogs (up to **50,000 products per store**), true bestseller rankings, variant-level prices, discounts, stock ratios, SKUs, UPC/EAN/GTIN barcodes, shipping weights, Shopify theme & currency, store collections, social links, and **50+ installed Shopify apps** — ready for CSV/Excel export, e-commerce monitoring, and AI agents (MCP).

**Pay only for matching products returned:** items excluded by your filters (`onlyInStock`, `onlyDiscounted`, `minPrice`, `maxPrice`, `maxDaysSincePublished`, `searchKeyword`) are **not billed**.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Products | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Product extracted** (`product-extracted`) | `$0.0008` | **`$0.80`** | Charged **only** for matching products written to the dataset |

- **No monthly subscription** and **no extra platform compute/proxy fees** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can extract **~6,200 Shopify products**.

---

## What It Extracts

- **Bestseller Rankings & Full Catalog**: Fetches `/collections/all/products.json?sort_by=best-selling` (with automatic fallback to `/products.json` if disabled by a store) across up to 200 pages (50,000 products/store).
- **Variant-Level Pricing, Barcodes & Stock**: `price`, `maxPrice`, `compareAtPrice`, `discountPct`, `isOnSale`, `inStock`, `stockRatioPct`, `variantCount`, `availableVariants`, `skus[]`, `barcodes[]`, `weightGrams`, `options[]`, and `variantSummary[]`.
- **New-Arrival / Winning-Product Detection**: `daysSincePublished`, `isNewArrival` (≤30 days), plus `maxDaysSincePublished` filter to spot freshly launched items.
- **Store Tech & Marketing Stack (50+ Shopify Apps)**: Scans store homepage for `shopifyTheme`, `storeCurrency`, `country`, `storeSocials` (Instagram, TikTok, Facebook, YouTube, Pinterest), and 50+ apps including Klaviyo, Omnisend, Attentive, Postscript, Yotpo, Judge.me, Loox, Okendo, Recharge, Skio, Gorgias, Triple Whale, Northbeam, Elevar, Afterpay, Klarna, Shop Pay, Loop Returns, PageFly, and Meta/TikTok Pixels.
- **Store Collections & Analytics (`SUMMARY` in Key-Value Store)**: Fetches up to 50 public collections (`/collections.json`) and computes per-store `avgPrice`, `minPrice`, `maxPrice`, `onSalePct`, and `inStockPct`.

---

## Input Example

All field names below match the Actor's **Input** tab directly:

```json
{
  "storeUrls": ["colourpop.com"],
  "sortByBestsellers": true,
  "collectionHandle": "",
  "maxProductsPerStore": 50,
  "detectStoreApps": true,
  "fetchStoreCollections": true,
  "onlyInStock": false,
  "onlyDiscounted": false,
  "minPrice": 0,
  "maxPrice": 0,
  "maxDaysSincePublished": 0,
  "searchKeyword": "",
  "proxyConfiguration": {
    "useApifyProxy": true,
    "apifyProxyGroups": ["RESIDENTIAL"]
  }
}
```

---

## Output Example (Verified Live Run)

Each product produces one flat, CSV/Excel-ready row (also previewable with product thumbnails in the **Output** tab):

```json
{
  "storeDomain": "allbirds.com",
  "storeCurrency": "CAD",
  "shopifyTheme": "[DNAM Theme July 2026]",
  "bestsellerRank": 1,
  "productId": "7532018434128",
  "handle": "mens-wool-runners",
  "title": "Men's Wool Runners",
  "vendor": "Allbirds",
  "productType": "Shoes",
  "tags": ["allbirds", "mens", "wool"],
  "price": 98,
  "maxPrice": 98,
  "compareAtPrice": null,
  "discountPct": 0,
  "isOnSale": false,
  "inStock": true,
  "stockRatioPct": 86,
  "variantCount": 7,
  "availableVariants": 6,
  "skus": ["A10001M080", "A10001M090"],
  "barcodes": ["840123456789"],
  "weightGrams": 520,
  "daysSincePublished": 83,
  "isNewArrival": false,
  "detectedStoreAppsCount": 4,
  "detectedStoreApps": ["Attentive SMS", "Shop Pay", "Elevar", "Google Tag Manager"],
  "primaryImage": "https://cdn.shopify.com/s/files/1/...",
  "productUrl": "https://allbirds.com/products/mens-wool-runners"
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

Add this to your `claude_desktop_config.json` or Cursor MCP configuration:

```json
{
  "mcpServers": {
    "apify-shopify-spy": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "gerard_yun/shopify-store-products-spy-mcp"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

Source code is public on GitHub: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-17-shopify-store-spy).
