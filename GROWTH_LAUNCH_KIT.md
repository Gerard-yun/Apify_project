# SitePulse Chrome Extension & MCP Integration Launch Kit

**Extension Name:** SitePulse — Instant SEO, Tech Stack & Shopify Spy  
**Mission:** Empower marketers, developers, and analysts to audit websites, discover tech stacks, and extract competitive intelligence in seconds — powered by Apify MCP Actors.

---

## 1. Chrome Web Store Listing

### Title
**SitePulse — Instant SEO, Tech Stack & Shopify Spy**

### Short Summary (132 chars max)
One-click website intelligence. Audit SEO, reveal tech stack, check SSL/DNS, and extract Shopify data. Zero setup. 100% browser-based.

### Detailed Description

**Stop juggling five different tools. Start getting answers.**

SitePulse is a free Chrome extension that turns any website into an instant intelligence source. Whether you're auditing a client's site, researching a competitor, or building a lead list, SitePulse connects you directly to the power of Apify's MCP Actors — but with zero configuration, zero API keys, and zero backend infrastructure.

**What You Get (Instantly):**

🔍 **SEO Audit Crawler** — Analyze on-page SEO, meta tags, headings, and content structure. Perfect for quick client audits or competitive analysis.

🛠️ **Tech Stack Reveal** — Detect what CMS, frameworks, analytics, and tools power any website. See Shopify stores, WordPress installs, React apps, and more at a glance.

🛡️ **SSL/DNS Security Check** — Verify domain security posture, certificate validity, DNS records, and email authentication (SPF, DKIM, DMARC). Essential for due diligence.

📄 **Web-to-Markdown Extraction** — Convert any webpage to clean, LLM-ready Markdown. Feed content to Claude, Cursor, or your AI workflow with one click.

💼 **B2B Lead Enrichment** — Turn any website URL into structured business data: company info, contact patterns, tech adoption signals, and industry classification.

**Why SitePulse?**

✅ **Zero Configuration** — No API keys, no MCP server setup, no JSON configs. Install and go.

✅ **100% Browser-Based** — All processing happens locally or via secure Apify actors. Your data stays private.

✅ **Free Forever** — This extension will always be free. We monetize through premium Apify usage tiers (if you need them), not by charging for the extension itself.

✅ **MCP-Native Architecture** — Under the hood, SitePulse orchestrates multiple Apify MCP Actors, giving you a unified interface to what would otherwise require complex integrations.

✅ **Perfect for AI Workflows** — Use the extracted data directly in Claude Desktop, Cursor, n8n, or any MCP-compatible client. Your website intelligence becomes a reusable asset.

**Who It's For:**

- **SEO Agencies** — Rapid-fire client audits without leaving the browser.
- **Developers** — Competitor tech stack discovery and content extraction.
- **Analysts** — Lead research and market intelligence gathering.
- **AI Builders** — Feed structured web data into LLM workflows.
- **Shopify Store Owners** — Spy on competitor stores and extract product data.

**The Privacy Promise:**

SitePulse collects zero personal data. All processing happens either in your browser (for quick checks) or via Apify's secure infrastructure (for heavy crawls). We don't track you, we don't sell data, and we don't require accounts. Your audits, your data, your control.

**Install Now** and turn every URL into actionable intelligence.

---

### Category
**Productivity** (secondary tag: Developer Tools, SEO)

### Privacy Policy (Chrome Web Store Submission)

**SitePulse Privacy Commitment**

Last updated: December 18, 2026

**Data Collection: ZERO**

SitePulse does not collect, store, or transmit any personal data. Here's exactly what that means:

1. **No Account Required** — You can use every feature without signing up or providing an email.

2. **Local-First Architecture** — Quick checks (SSL verification, basic tech detection) run entirely in your browser using JavaScript. No server round-trips.

3. **Optional Apify Integration** — For heavy operations (full SEO crawls, RAG extraction, bulk lead enrichment), SitePulse uses Apify's MCP infrastructure. These requests are processed by Apify's actors under their privacy policy. You control whether to use these features.

4. **No Analytics or Tracking** — We don't use Google Analytics, Firebase, or any tracking SDK. We don't log your URLs or audit history.

5. **No Third-Party Sharing** — We never sell, rent, or share data with advertisers or data brokers. Period.

**Permissions Explained:**

- **activeTab** — Allows SitePulse to read the current page when you click the extension icon. This is required for all website intelligence features.
- **host_permissions** — Allows crawling of websites you explicitly request audits for. We do not automatically crawl or scan.

**Open Source Commitment:**

SitePulse is free and open for inspection. We believe privacy should be verifiable, not just promised.

**Contact:**

For privacy questions or concerns, reach out via Apify's contact form or the Chrome Web Store developer support channel.

---

## 2. Community Launch Posts

### Post 1: Show HN (Hacker News)

**Title:** Show HN: SitePulse – Chrome extension that audits websites and extracts data via Apify MCP

**Body:**

Hey HN,

I built SitePulse, a free Chrome extension that solves a problem I kept hitting: wanting to quickly audit a website's SEO, tech stack, or security posture without firing up five different tools or writing a script.

The trick: SitePulse acts as a unified frontend to four Apify MCP Actors I maintain:
- B2B Lead & Tech Stack Enricher
- Website SEO Audit Crawler  
- Domain SSL/DNS Security Auditor
- Web-to-Markdown RAG Crawler

Instead of requiring users to configure MCP servers, manage API keys, or write integration code, SitePulse wraps everything in a one-click Chrome extension. Click the icon, get intelligence.

**What it does:**
- Instant SEO audit (meta tags, headings, content structure)
- Tech stack detection (CMS, frameworks, analytics)
- SSL/DNS security check (certs, SPF, DKIM, DMARC)
- Web-to-Markdown extraction (LLM-ready content)
- B2B lead enrichment (company data, industry signals)

**Why free?**
I'm using this as a gateway to Apify's MCP ecosystem. If you need heavy usage (bulk crawls, large extractions), you'll hit Apify's usage-based pricing. The extension itself will always be free.

**Tech stack:**
- Chrome Extension Manifest V3
- Apify MCP Actors (JavaScript/TypeScript)
- No backend, no database, no tracking

**Privacy:**
Zero data collection. Quick checks run in-browser. Heavy operations go through Apify's infrastructure (user-controlled).

Would love feedback on the UX and feature priorities. Also happy to answer questions about MCP architecture or Apify integration patterns.

[Chrome Web Store link]

---

### Post 2: r/n8n (Reddit)

**Title:** I built a Chrome extension that feeds clean website data into n8n workflows (SitePulse)

**Body:**

Fellow automation folks,

I've been building n8n workflows for client intelligence gathering, and I kept hitting the same bottleneck: getting structured website data without writing custom scrapers for each site.

So I built SitePulse, a Chrome extension that extracts SEO data, tech stack info, and page content in formats that play nicely with automation.

**The workflow I use:**

1. Browse to a prospect's site
2. Click SitePulse icon → extract tech stack + SEO data
3. Export as JSON/Markdown
4. Feed into n8n webhook → enrich CRM record

**Why this beats traditional scraping:**

SitePulse uses Apify MCP Actors under the hood. For n8n users, this means:
- No maintaining custom Puppeteer/Playwright scripts
- Structured data out (not raw HTML)
- Handles JS-rendered sites (Shopify, React apps)
- LLM-ready Markdown extraction for AI workflows

**Concrete use case:**

I run an n8n workflow that:
1. Takes a list of 50 prospect domains from a CSV
2. Calls SitePulse's SEO crawler API endpoint
3. Enriches each with tech stack data
4. Scores leads based on CMS type + security posture
5. Pushes qualified leads to HubSpot

The SitePulse extension makes the manual research part instant, so I can validate data quality before automating at scale.

**Available now:**
- Chrome Web Store: [link]
- Free, no account required
- The heavy lifting is done by Apify MCP Actors (you can use them independently in n8n too)

**For n8n builders:**
If you're already using Apify actors in your workflows, SitePulse is essentially a no-code frontend. If you're not, this might be your easiest entry point to MCP-based automation.

Would love to see what workflows you build with this. Happy to share my n8n JSON if useful.

---

### Post 3: Dev.to (Tutorial Style)

**Title:** How to Connect Apify MCP Actors to Claude Desktop in 60 Seconds (No Code)

**Body:**

If you've seen people talking about "MCP servers" and "AI workflow orchestration" but didn't want to mess with JSON configs and API keys, this is for you.

I'm going to show you how to wire Apify's MCP Actors (website intelligence tools) into Claude Desktop using my SitePulse Chrome extension as the bridge.

**The setup (seriously 60 seconds):**

1. **Install SitePulse** from the Chrome Web Store (free, no signup)
2. **Open Claude Desktop** (or use claude.ai in browser)
3. **Browse to any website** you want to analyze
4. **Click the SitePulse icon** and choose your action:
   - "Audit SEO" → get structured SEO data
   - "Reveal Tech Stack" → see what powers the site
   - "Extract as Markdown" → get LLM-ready content
   - "Check Security" → SSL/DNS audit

**The magic happens here:**

SitePulse doesn't just show you data in a popup. It formats everything as structured JSON/Markdown that you can:
- Copy-paste into Claude conversations
- Use with Claude's "Analyze this data" prompts
- Feed into other MCP-compatible tools

**Example workflow I use:**

1. Find a competitor's site
2. Use SitePulse to extract their tech stack + SEO structure
3. Paste into Claude: "Analyze this tech stack and suggest optimizations for my site"
4. Get actionable recommendations in seconds

**Why this works when other MCP setups don't:**

MCP (Model Context Protocol) is powerful but requires:
- Running a local MCP server
- Managing API keys in config files
- Writing JSON to define server connections

SitePulse hides all that complexity. The Chrome extension handles the Apify MCP integration under the hood. You get the intelligence without the infrastructure.

**For developers who want to go deeper:**

SitePulse is a thin wrapper around four Apify MCP Actors:
- b2b-website-lead-enricher-mcp
- website-seo-audit-crawler-mcp
- domain-ssl-dns-security-intel-mcp
- web-to-markdown-rag-mcp

You can use these actors independently in your own MCP servers or n8n workflows. The extension is just the easiest entry point.

**What's next:**

I'm working on a direct MCP server mode that'll let you use these actors from any MCP client (Cursor, Claude Desktop native, etc.). The Chrome extension will remain free as the "zero-config" option.

Try it out and let me know what workflows you build. Would love to feature community use cases.

[Chrome Web Store link] | [Apify Actor links]

---

## 3. Additional Launch Assets

### Twitter/X Launch Thread Template

**Tweet 1 (Hook):**
Just launched SitePulse — a free Chrome extension that turns any website into an instant intelligence source.

SEO audit, tech stack reveal, security check, and LLM-ready content extraction. All in one click.

Zero config. Zero tracking. Zero cost.

🧵

**Tweet 2 (Problem):**
The problem: Getting website intelligence meant juggling multiple tools.

- SEO audit? Separate tool.
- Tech stack? Wappalyzer + DevTools.
- Security check? SSL labs.
- Content extraction? Custom scripts.

SitePulse unifies all of this.

**Tweet 3 (Solution):**
SitePulse is a unified frontend to Apify's MCP Actors.

Install the extension → click the icon → get structured data.

That's it. No API keys, no JSON configs, no backend setup.

The intelligence comes from four specialized Apify actors working behind the scenes.

**Tweet 4 (Features):**
What you get:

🔍 SEO audit (meta, headings, structure)
🛠️ Tech stack detection (CMS, frameworks)
🛡️ SSL/DNS security check
📄 Web-to-Markdown (LLM-ready)
💼 B2B lead enrichment

All from one extension.

**Tweet 5 (Privacy):**
Privacy commitment:

❌ No account required
❌ No tracking or analytics
❌ No data collection

Quick checks run locally in your browser. Heavy operations use Apify's infrastructure (user-controlled).

**Tweet 6 (Use cases):**
Who's this for?

→ SEO agencies: client audits in seconds
→ Developers: competitor research
→ Analysts: lead intelligence
→ AI builders: structured data for LLM workflows

**Tweet 7 (MCP angle):**
Under the hood, SitePulse orchestrates Apify MCP Actors.

This means you get MCP-level intelligence without MCP-level complexity.

For developers: the actors are available independently if you want to build your own workflows.

**Tweet 8 (CTA):**
SitePulse is live on the Chrome Web Store.

Free forever. No account. No tracking.

Link: [Chrome Web Store URL]

Would love feedback and use cases. RT appreciated if you find this useful.

---

### Product Hunt Launch Description (if applicable)

**Tagline:** Instant website intelligence via Chrome extension

**Description:**

SitePulse is a free Chrome extension that provides instant SEO audits, tech stack detection, security checks, and LLM-ready content extraction from any website.

Unlike traditional tools that require multiple subscriptions or complex setup, SitePulse offers a unified interface powered by Apify's MCP Actors — but with zero configuration.

**Key Features:**
- One-click SEO audit
- Tech stack reveal (CMS, frameworks, analytics)
- SSL/DNS security check
- Web-to-Markdown extraction for AI workflows
- B2B lead enrichment

**Why It's Different:**
- Zero API keys or account setup
- 100% browser-based processing
- MCP-native architecture
- Free forever (monetizes through optional Apify usage tiers)

**Perfect for:**
SEO professionals, developers, analysts, and AI builders who need quick website intelligence without the overhead.

---

### Email Outreach Template (for beta testers or partners)

**Subject:** Quick feedback request: New Chrome extension for website intelligence

Hi [Name],

I just launched SitePulse, a free Chrome extension that provides instant website intelligence (SEO, tech stack, security, content extraction) via a unified interface.

Given your work in [their field], I thought you might find it useful for [specific use case].

**What it does:**
- One-click website audits
- Zero configuration (no API keys, no accounts)
- Powered by Apify MCP Actors under the hood

**Privacy:**
Zero data collection. Everything runs in-browser or via Apify's infrastructure (user-controlled).

Would you mind taking it for a spin and sharing any feedback? I'm particularly interested in use cases from [SEO agencies / developers / analysts].

Link: [Chrome Web Store URL]

Thanks,
[Your name]

---

## 4. Launch Checklist

### Pre-Launch
- [ ] Test extension on Chrome 120+ (latest stable)
- [ ] Verify all four Apify actors respond correctly
- [ ] Create promo video (30-60 seconds, screen capture)
- [ ] Prepare screenshots for Chrome Web Store (5-8 images)
- [ ] Set up landing page (if not using CWS page directly)
- [ ] Draft blog post for company website/blog

### Launch Day
- [ ] Submit to Chrome Web Store (review takes 1-3 days)
- [ ] Post to Hacker News (Show HN)
- [ ] Post to r/n8n, r/webdev, r/SEO
- [ ] Share on Twitter/X with thread
- [ ] Post to LinkedIn
- [ ] Email beta testers/partners
- [ ] Monitor for bugs/feedback (first 24 hours critical)

### Post-Launch
- [ ] Respond to all reviews/comments
- [ ] Track install metrics (CWS dashboard)
- [ ] Collect user feedback for v1.1 roadmap
- [ ] Follow up with power users for testimonials
- [ ] Consider Product Hunt launch (if traction builds)

---

## 5. SEO Keywords for Chrome Web Store

**Primary:**
- SEO audit tool
- Tech stack detector
- Website analyzer
- Shopify spy tool
- Domain security checker

**Secondary:**
- Chrome extension SEO
- Website intelligence
- Competitor analysis tool
- Web scraping extension
- MCP Chrome extension
- Free SEO tool
- Website audit extension

---

## 6. Support & Documentation

### FAQ Template (for extension support page)

**Q: Is SitePulse really free?**
A: Yes, the extension is free forever. Some heavy operations (bulk crawls, large extractions) use Apify's infrastructure, which has usage-based pricing. You control when to use these features.

**Q: Do you collect my data?**
A: No. SitePulse collects zero personal data. Quick checks run locally in your browser. Heavy operations go through Apify's secure infrastructure.

**Q: Do I need an account?**
A: No. Install and use immediately.

**Q: Can I use this for commercial client work?**
A: Absolutely. Use it for audits, research, lead generation — whatever helps your business.

**Q: How is this different from Wappalyzer or similar tools?**
A: SitePulse provides unified intelligence (SEO + tech stack + security + content extraction) in one click, with LLM-ready output formats for AI workflows.

---

**End of Launch Kit**

*Generated for SitePulse extension launch. Adjust links, pricing details, and branding as needed.*