# Domain SSL, DNS, Email Auth & Security Headers Auditor Pro (MCP) — v2.0

**The most comprehensive domain security audit tool on the Apify Store — built for developers, security teams, and agencies who demand actionable intelligence, not just pass/fail checks.**

🚀 **v2.0 just shipped:** A+ to F securityGrade & 0-100 securityScore, actionable criticalFindings/warningFindings/remediationSteps, TLS certificate expiry tracking, full HTTP security header audit, DNS CAA record analysis, IPv6 checks, DMARC policy strength scoring, and common DKIM selector probing.

**Pricing:** `$0.01` start + `$0.01`/domain — **$10.00 per 1,000 domains**. No monthly subscription. No platform usage fees. No contracts. Pay only for what you audit.

---

## Why This Beats Every Other Auditor

| Feature | This Actor | SSL Labs | SecurityHeaders | UpGuard |
|---|---|---|---|---|
| Price per 1,000 domains | **$10.00** | Free (rate-limited) | Free (rate-limited) | $100+/month |
| Monthly subscription required | ❌ No | N/A | N/A | ✅ Yes |
| Platform usage fees | ❌ None | N/A | N/A | Varies |
| A+ to F securityGrade | ✅ Built-in | ✅ | ✅ | ✅ |
| 0-100 securityScore | ✅ Built-in | ❌ | ❌ | ❌ |
| Actionable criticalFindings/warningFindings | ✅ Built-in | ❌ | ❌ | Partial |
| Remediation steps | ✅ Built-in | ❌ | ❌ | Partial |
| TLS certificate expiry status | ✅ Built-in | ✅ | ❌ | ✅ |
| SAN count | ✅ Built-in | ✅ | ❌ | ❌ |
| HTTP-to-HTTPS redirect enforcement | ✅ Built-in | ❌ | ❌ | ❌ |
| Full security header audit (8 headers) | ✅ Built-in | ❌ | ✅ | ✅ |
| HSTS preload/includeSubDomains check | ✅ Built-in | ❌ | ✅ | ❌ |
| CSP audit | ✅ Built-in | ❌ | ✅ | ❌ |
| X-Powered-By leak detection | ✅ Built-in | ❌ | ❌ | ❌ |
| DNS CAA record analysis | ✅ Built-in | ❌ | ❌ | ✅ |
| IPv6 check | ✅ Built-in | ❌ | ❌ | ❌ |
| DNS & email provider detection | ✅ Built-in | ❌ | ❌ | ❌ |
| DMARC policy strength | ✅ Built-in | ❌ | ❌ | ✅ |
| Common DKIM selector probing | ✅ Built-in | ❌ | ❌ | ❌ |
| MCP integration (Claude Desktop / Cursor) | ✅ Built-in | ❌ | ❌ | ❌ |

**Bottom line:** You get more actionable intelligence for less money, with no subscription lock-in.

---

## v2.0 Killer Features

### 🏆 A+ to F SecurityGrade & 0-100 SecurityScore

Get a single, clear security posture rating that tells you exactly how secure a domain is. Grade from A+ to F, with a numeric score from 0-100. Filter, sort, and export with confidence.

### 🚨 Actionable Findings: criticalFindings / warningFindings / remediationSteps

Stop staring at raw headers. We translate security posture into **actionable intelligence**:

- **criticalFindings:** Issues that must be fixed immediately (expired certs, missing HSTS, weak DMARC).
- **warningFindings:** Issues that should be addressed soon (missing CSP, permissive CORS).
- **remediationSteps:** Step-by-step instructions to fix every finding.

### 🔐 TLS Certificate Expiry Status & SAN Count

Track certificate health in real time:

- **HEALTHY:** Certificate valid, expires in 30+ days.
- **EXPIRING_SOON:** Certificate expires within 30 days. Renew now.
- **EXPIRED:** Certificate is expired. Fix immediately.

We also report SAN (Subject Alternative Name) count so you know how many domains a certificate covers.

### 🔗 HTTP-to-HTTPS Redirect Enforcement Check

Verify that HTTP traffic is properly redirected to HTTPS. No more mixed-content warnings or insecure form submissions.

### 🛡️ Full Security Header Audit

We check **8 critical security headers** and tell you exactly what's missing or misconfigured:

- **HSTS:** `max-age`, `includeSubDomains`, `preload` — is it enforced? Are subdomains covered? Is it preload-ready?
- **CSP (Content-Security-Policy):** Is it present? Is it permissive or restrictive?
- **X-Frame-Options:** Is clickjacking protection enabled?
- **X-Content-Type-Options:** Is MIME sniffing blocked?
- **Referrer-Policy:** Is referrer leakage controlled?
- **Permissions-Policy:** Are browser features locked down?
- **COOP (Cross-Origin-Opener-Policy):** Is isolation enforced?
- **X-Powered-By leak detection:** Are server details exposed?

### 📧 DNS CAA Record Analysis

Check Certificate Authority Authorization (CAA) records. Know exactly which CAs are authorized to issue certificates for a domain — and whether wildcard issuance is blocked.

### 🌐 IPv6 Check

Verify IPv6 support. Ensure your domain is reachable over IPv6 and that DNS records include AAAA entries.

### 🔍 DNS & Email Provider Detection

Identify the DNS provider and email infrastructure behind every domain in real time. Know where your traffic and mail are going.

### 🔐 DMARC Policy Strength

Go beyond "pass/fail." We analyze DMARC policies:

- **reject** (strictest) — Unauthenticated emails are rejected.
- **quarantine** (moderate) — Unauthenticated emails are quarantined.
- **none** (none) — No enforcement. Spoofing risk.

Understand the real security posture of every domain you audit.

### 📬 Common DKIM Selector Probing

We probe common DKIM selectors automatically:

- `google`
- `selector1`
- `selector2`
- `default`
- `k1`

Know exactly which selectors are in use and whether DKIM signing is properly configured.

---

## Pricing

| Volume | Price |
|---|---|
| First 1,000 domains | **$10.00** |
| Next 10,000 domains | **$100.00** |
| Next 100,000 domains | **$1,000.00** |

**Formula:** `$0.01` start + `$0.01` per domain.

- ✅ No monthly subscription
- ✅ No platform usage fees
- ✅ No contracts or commitments
- ✅ Cancel anytime, pay only for what you use

**Compare:** UpGuard charges $100+/month for enterprise-grade audits. SSL Labs and SecurityHeaders are free but rate-limited and lack actionable remediation steps. You get enterprise intelligence at 1/10th the cost.

---

## JSON Input Example

```json
{
  "domains": [
    "example.com",
    "google.com",
    "github.com"
  ]
}
```

## JSON Output Example

```json
[
  {
    "domain": "example.com",
    "securityGrade": "A+",
    "securityScore": 98,
    "tlsCertificate": {
      "status": "HEALTHY",
      "expiresInDays": 89,
      "sanCount": 2
    },
    "httpToHttpsRedirect": true,
    "securityHeaders": {
      "hsts": {
        "present": true,
        "maxAge": 31536000,
        "includeSubDomains": true,
        "preload": true
      },
      "csp": {
        "present": true,
        "policy": "default-src 'self'"
      },
      "xFrameOptions": "DENY",
      "xContentTypeOptions": "nosniff",
      "referrerPolicy": "strict-origin-when-cross-origin",
      "permissionsPolicy": "camera=(), microphone=(), geolocation=()",
      "coop": "same-origin",
      "xPoweredBy": null
    },
    "caaRecords": [
      {
        "flags": 0,
        "tag": "issue",
        "value": "letsencrypt.org"
      }
    ],
    "ipv6Enabled": true,
    "dnsProvider": "Cloudflare",
    "emailProvider": "Google Workspace",
    "dmarcPolicy": "reject",
    "dkimSelectors": ["google", "selector1"],
    "criticalFindings": [],
    "warningFindings": [],
    "remediationSteps": []
  },
  {
    "domain": "example.org",
    "securityGrade": "C",
    "securityScore": 45,
    "tlsCertificate": {
      "status": "EXPIRING_SOON",
      "expiresInDays": 12,
      "sanCount": 1
    },
    "httpToHttpsRedirect": false,
    "securityHeaders": {
      "hsts": {
        "present": false
      },
      "csp": {
        "present": false
      },
      "xFrameOptions": null,
      "xContentTypeOptions": null,
      "referrerPolicy": null,
      "permissionsPolicy": null,
      "coop": null,
      "xPoweredBy": "Apache/2.4.41 (Ubuntu)"
    },
    "caaRecords": [],
    "ipv6Enabled": false,
    "dnsProvider": null,
    "emailProvider": null,
    "dmarcPolicy": "none",
    "dkimSelectors": [],
    "criticalFindings": [
      "TLS certificate expires in 12 days",
      "No HSTS header",
      "No HTTP-to-HTTPS redirect",
      "No DMARC policy"
    ],
    "warningFindings": [
      "X-Powered-By header exposes server version",
      "No CSP header",
      "No X-Frame-Options header"
    ],
    "remediationSteps": [
      "Renew TLS certificate immediately",
      "Add HSTS header with max-age=31536000; includeSubDomains; preload",
      "Enable HTTP-to-HTTPS redirect",
      "Configure DMARC policy to reject or quarantine",
      "Remove or obfuscate X-Powered-By header",
      "Add Content-Security-Policy header",
      "Add X-Frame-Options: DENY header"
    ]
  }
]
```

---

## 30-Second MCP Setup (Claude Desktop / Cursor)

Add this to your MCP config (`claude_desktop_config.json` or Cursor MCP settings):

```json
{
  "mcpServers": {
    "domain-security-auditor": {
      "command": "npx",
      "args": ["-y", "@apify/actor-mcp-client", "gerard_yun/domain-ssl-dns-security-intel-mcp"]
    }
  }
}
```

Restart Claude Desktop or Cursor. Done. Your AI assistant can now audit domain security, check TLS certificates, analyze headers, and generate remediation steps — all in natural language.

---

## Use Cases

- **Security teams:** Audit domain posture before penetration tests or compliance reviews.
- **Developers:** Verify security headers, TLS configs, and DNS records across environments.
- **Agencies:** White-label security audits for clients. No subscription overhead.
- **DevOps teams:** Monitor certificate expiry, header compliance, and DNS health at scale.
- **Consultants:** Deliver actionable security reports with remediation steps, not just grades.

---

## Why v2.0 Is Different

Every other auditor gives you a grade and walks away. We give you **actionable intelligence**:

- **Not just "what's the grade?"** — We tell you **what's wrong and how to fix it.**
- **Not just "is the cert valid?"** — We tell you **when it expires and how many SANs it covers.**
- **Not just "what headers are present?"** — We tell you **which ones are missing and why they matter.**

Build safer domains. Audit faster. Deliver better reports.

---

**Ready to audit?** [Launch the Actor](https://apify.com/gerard_yun/domain-ssl-dns-security-intel-mcp) and start securing your domains in seconds.