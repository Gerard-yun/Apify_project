# B2B Company Website Lead & Tech Stack Enricher (MCP)

Turn any list of company domains or URLs into structured, sales-ready B2B lead records in one run — combining deep website crawling (`/contact`, `/about`, `/pricing`, `/security`, `/careers`), live DNS MX/SPF/DMARC email provider detection, 12+ social & messaging links, 55+ tech stack signatures, 13 ATS hiring boards, and a 0–100 `leadScore`.

**Pay only for successful enrichments:** failed or unreachable domains are **not billed**.

---

## Pricing (Transparent Pay-Per-Event)

| Event | Price | Cost per 1,000 Domains | Notes |
| :--- | :---: | :---: | :--- |
| **Actor start** (`actor-start`) | `$0.001` | — | Charged once per run |
| **Domain enriched** (`domain-enriched`) | `$0.0015` | **`$1.50`** | Charged **only** for domains with `status: "OK"` (failed domains are free) |

- **No monthly subscription** and **no extra platform compute/proxy markup** (standard Apify Store tier discounts apply: Bronze 10%, Silver 20%, Gold 30%).
- On Apify's `$5` Free tier, you can enrich **~3,300 company domains**.

---

## What It Extracts per Domain

- **Categorized Emails & Phones**: Deduplicated `emails`, split into `salesEmails` (`sales@`, `hello@`, `contact@`), `personalEmails` (non-role), and `supportEmails`, plus `tel:` phone numbers.
- **Live DNS & Email Deliverability**: `hasValidMx`, `emailProvider` (`Google Workspace`, `Microsoft 365`, `Proofpoint`, `Mimecast`, `Zoho`, `Proton Mail`, `Amazon SES`, etc.), `hasSpf`, `hasDmarc`, and `mxRecords`.
- **12+ Social & Messaging Links**: `linkedinUrl`, `twitterUrl`, `githubUrl`, `crunchbaseUrl`, `youtubeUrl`, `instagramUrl`, `facebookUrl`, `tiktokUrl`, `threadsUrl`, `discordUrl`, `telegramUrl`, and `whatsappUrl`.
- **55+ Categorized Tech Stack Signals**: Grouped in `techByCategory` across `payments` (Stripe, Paddle, Chargebee), `crm` (HubSpot, Salesforce, Marketo, Clearbit, 6sense, Calendly), `support` (Intercom, Zendesk, Crisp, Drift, Gorgias), `analytics` (GA4, Segment, PostHog, Mixpanel, Amplitude, Hotjar), `frontend`/`cms`/`ecommerce` (Next.js, React, Webflow, Shopify, WordPress), and `infra`/`auth` (Cloudflare, Vercel, Auth0, Clerk, Okta, Sentry).
- **Hiring & Enterprise Signals**: `isHiring`, `atsProvider` (Greenhouse, Lever, Ashby, Workday, Workable, Rippling, BambooHR, SmartRecruiters, Recruitee, Personio, Teamtailor, Dover, Wellfound), `careersUrl`, `hasPricingPage`, `pricingUrl`, and `enterpriseSignals` (`SOC 2`, `ISO 27001`, `HIPAA`, `GDPR`, `Enterprise SSO/SAML`, `Sales-Led Demo CTA`, `PLG Free Trial`).
- **Organization JSON-LD Metadata**: `legalName`, `hqAddress`, `foundingDate`, and `logoUrl` extracted from Schema.org `Organization` blocks.
- **0–100 Lead Quality Score**: Filter out low-signal domains automatically via `minLeadScore`.

---

## Input Example

All field names below match the Actor's **Input** tab directly:

```json
{
  "domains": [
    "stripe.com",
    "linear.app",
    "apify.com"
  ],
  "crawlContactPages": true,
  "verifyDnsEmailIntel": true,
  "minLeadScore": 0,
  "maxConcurrency": 10,
  "proxyConfiguration": {
    "useApifyProxy": true
  }
}
```

---

## Output Example (Verified Live Run)

Each domain produces one flat, CSV/Excel/CRM-friendly row (also viewable in the **Output** tab):

```json
{
  "domain": "apify.com",
  "url": "https://apify.com/",
  "companyTitle": "Apify: Full-stack web scraping and data extraction platform",
  "legalName": "Apify",
  "leadScore": 100,
  "emails": ["hello@apify.com"],
  "salesEmails": ["hello@apify.com"],
  "personalEmails": [],
  "supportEmails": [],
  "phones": [],
  "hasValidMx": true,
  "emailProvider": "Google Workspace",
  "hasSpf": true,
  "hasDmarc": true,
  "linkedinUrl": "https://www.linkedin.com/company/apifytech",
  "twitterUrl": "https://x.com/apify",
  "githubUrl": "https://github.com/apify",
  "discordUrl": "https://discord.com/invite/jyEM2PRvMU",
  "techStackCount": 7,
  "techStack": ["Cloudflare", "Google Analytics 4", "Google Tag Manager", "Next.js", "PostHog", "React", "Stripe"],
  "techByCategory": {
    "analytics": ["Google Analytics 4", "Google Tag Manager", "PostHog"],
    "frontend": ["Next.js", "React"],
    "infra": ["Cloudflare"],
    "payments": ["Stripe"]
  },
  "enterpriseSignals": ["GDPR", "SOC 2", "Sales-Led Demo CTA"],
  "hasPricingPage": true,
  "pricingUrl": "https://apify.com/pricing",
  "isHiring": true,
  "atsProvider": "Greenhouse",
  "careersUrl": "https://apify.com/jobs",
  "pagesCrawled": 5,
  "status": "OK",
  "error": null
}
```

---

## Use with Claude Desktop, Cursor, or n8n (MCP)

Add this to your `claude_desktop_config.json` or Cursor MCP configuration:

```json
{
  "mcpServers": {
    "apify-b2b-enricher": {
      "command": "npx",
      "args": [
        "-y",
        "@apify/actors-mcp-server",
        "--actors",
        "gerard_yun/b2b-website-lead-enricher-mcp"
      ],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

Source code is public on GitHub: [Gerard-yun/Apify_project](https://github.com/Gerard-yun/Apify_project/tree/main/actor-16-b2b-lead-enricher).
