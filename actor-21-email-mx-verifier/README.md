# Bulk B2B Email, Disposable Blocker & MX/SPF/DMARC Verifier Pro (MCP) — v2.0

**The most comprehensive email verification suite on the Apify Store — built for developers, agencies, and sales teams who refuse to burn deliverability on bad lists.**

🚀 **v2.0 just shipped:** SAFE_TO_SEND / CAUTION / DO_NOT_SEND recommendations, 0-100 deliverabilityScore, 75+ disposable domain blocker, typo auto-suggestions, live MX provider detection, SPF/DMARC strength analysis, and parallel batch verification at scale.

**Pricing:** `$0.01` start + `$0.008`/email — **$8.00 per 1,000 emails**. No monthly subscription. No platform usage fees. No contracts. Pay only for what you verify.

---

## Why This Beats Every Other Verifier

| Feature | This Actor | NeverBounce | ZeroBounce |
|---|---|---|---|
| Price per 1,000 emails | **$8.00** | ~$11.00–$27.00 | ~$9.00–$14.00 |
| Monthly subscription required | ❌ No | ✅ Yes | ✅ Yes |
| Platform usage fees | ❌ None | Varies | Varies |
| SAFE_TO_SEND / CAUTION / DO_NOT_SEND | ✅ Built-in | ❌ | ❌ |
| 0-100 deliverabilityScore | ✅ Built-in | ❌ | ❌ |
| Disposable/burner domain blocker | ✅ 75+ domains | ❌ | ❌ |
| Typo auto-suggestions (didYouMean) | ✅ Built-in | ❌ | ❌ |
| Live MX provider detection | ✅ Built-in | ❌ | ❌ |
| Enterprise gateway detection | ✅ 6+ providers | ❌ | ❌ |
| SPF strictness & DMARC policy strength | ✅ Built-in | ❌ | ❌ |
| Role-based & B2B classification | ✅ Built-in | ❌ | ❌ |
| Output filters (onlySafeToSend / excludeDisposable) | ✅ Built-in | ❌ | ❌ |
| Parallel high-speed batch verification | ✅ Built-in | ✅ | ✅ |
| MCP integration (Claude Desktop / Cursor) | ✅ Built-in | ❌ | ❌ |

**Bottom line:** You get more intelligence for less money, with no subscription lock-in.

---

## v2.0 Killer Features

### 🎯 SAFE_TO_SEND / CAUTION / DO_NOT_SEND Recommendations

Stop guessing. Every email address gets a clear, actionable verdict based on MX validity, SPF/DMARC posture, disposable status, and role-based classification.

- **SAFE_TO_SEND:** Valid MX, strong SPF/DMARC, non-disposable, non-role-based. Ship it.
- **CAUTION:** Mixed signals — valid MX but weak DMARC, or role-based address. Review before sending.
- **DO_NOT_SEND:** Invalid domain, disposable/burner address, or hardened block. Never send.

### 📊 0-100 DeliverabilityScore

A single numeric score that tells you exactly how likely an email is to land in the inbox. Higher score = better deliverability. Filter, sort, and export with confidence.

### 🛡️ 75+ Disposable/Burner Domain Blocker

Built-in blocklist covering 75+ disposable email domains (mailinator, guerrillamail, 10minutemail, throwaway, etc.). Disposable addresses are flagged and can be excluded with a single filter flag.

### 💡 Typo Auto-Suggestions (didYouMean)

Send `gmial.com` and we'll tell you it probably meant `gmail.com`. Reduce bounces before they happen with intelligent domain correction suggestions.

### 🌐 Live DNS MX Provider & Enterprise Gateway Detection

Detect the actual email provider behind every domain in real time:

- **Google Workspace** (mx.google.com)
- **Microsoft 365** (outlook.com / protection.outlook.com)
- **Proofpoint** (mxa-proofpoint.net)
- **Mimecast** (mxa.mimecast.com)
- **Barracuda** (ess.barracudanetworks.com)
- **Cisco IronPort** (mx.ironport.com)

Know exactly where your emails are going — and whether the recipient's infrastructure can actually receive mail.

### 🔐 SPF Strictness & DMARC Policy Strength Analysis

Go beyond "pass/fail." We analyze:

- **SPF records:** `-all` (hard fail) vs `~all` (soft fail) vs `?all` (neutral)
- **DMARC policies:** `reject` (strictest) vs `quarantine` (moderate) vs `none` (none)

Understand the real security posture of every domain you verify.

### 🏷️ Role-Based & B2B Classification

Identify role-based addresses (info@, sales@, support@, admin@, etc.) and B2B patterns automatically. Filter out unqualified leads before they hit your CRM.

### 🔧 Optional Output Filters

- **`onlySafeToSend: true`** — Return only emails marked SAFE_TO_SEND. Clean lists, zero bounces.
- **`excludeDisposable: true`** — Strip all disposable/burner addresses from output.

### ⚡ Parallel High-Speed Batch Verification

Verify thousands of addresses simultaneously. No rate-limit bottlenecks. No sequential crawling. Just fast, parallel DNS lookups across distributed infrastructure.

---

## Pricing

| Volume | Price |
|---|---|
| First 1,000 emails | **$8.00** |
| Next 10,000 emails | **$80.00** |
| Next 100,000 emails | **$800.00** |

**Formula:** `$0.01` start + `$0.008` per email.

- ✅ No monthly subscription
- ✅ No platform usage fees
- ✅ No contracts or commitments
- ✅ Cancel anytime, pay only for what you use

**Compare:** NeverBounce charges ~$11–$27 per 1,000 with mandatory subscriptions. ZeroBounce charges ~$9–$14 per 1,000. You save 27–70% with us.

---

## JSON Input Example

```json
{
  "emails": [
    "john.smith@google.com",
    "jane.doe@proofpoint.com",
    "test@mailinator.com",
    "gmial.com",
    "admin@outlook.com"
  ],
  "onlySafeToSend": false,
  "excludeDisposable": false
}
```

## JSON Output Example

```json
[
  {
    "email": "john.smith@google.com",
    "status": "SAFE_TO_SEND",
    "deliverabilityScore": 95,
    "isDisposable": false,
    "isRoleBased": false,
    "mxProvider": "Google Workspace",
    "spfRecord": "-all",
    "dmarcPolicy": "reject",
    "didYouMean": null
  },
  {
    "email": "test@mailinator.com",
    "status": "DO_NOT_SEND",
    "deliverabilityScore": 0,
    "isDisposable": true,
    "isRoleBased": false,
    "mxProvider": null,
    "spfRecord": null,
    "dmarcPolicy": null,
    "didYouMean": null
  },
  {
    "email": "gmial.com",
    "status": "CAUTION",
    "deliverabilityScore": 40,
    "isDisposable": false,
    "isRoleBased": false,
    "mxProvider": null,
    "spfRecord": null,
    "dmarcPolicy": null,
    "didYouMean": "gmail.com"
  }
]
```

---

## 30-Second MCP Setup (Claude Desktop / Cursor)

Add this to your MCP config (`claude_desktop_config.json` or Cursor MCP settings):

```json
{
  "mcpServers": {
    "bulk-email-verifier": {
      "command": "npx",
      "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/bulk-email-domain-verifier-mcp"]
    }
  }
}
```

Restart Claude Desktop or Cursor. Done. Your AI assistant can now verify bulk emails, filter disposables, and analyze SPF/DMARC posture — all in natural language.

---

## Use Cases

- **Sales teams:** Clean your outreach lists before sending. No bounces, no spam traps.
- **Marketers:** Verify before campaign launch. Protect your sender reputation.
- **Developers:** Integrate via MCP or API. Filter disposables, detect typos, audit deliverability.
- **Agencies:** White-label verification for clients. No subscription overhead.
- **Recruiters:** Validate candidate emails. Avoid role-based black holes.

---

## Why v2.0 Is Different

Every other verifier gives you a binary "valid/invalid" answer. We give you **intelligence**:

- **Not just "is it valid?"** — We tell you **should you send it?**
- **Not just "does it exist?"** — We tell you **how likely is it to land in the inbox?**
- **Not just "what's the MX record?"** — We tell you **what provider is behind it and how hardened it is.**

Build better lists. Send better emails. Get better results.

---

**Ready to verify?** [Launch the Actor](https://apify.com/gerard_yun/bulk-email-domain-verifier-mcp) and start cleaning your lists in seconds.