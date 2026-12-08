# OSV.dev Open-Source Package Vulnerability Scanner API (MCP)

## 🔓 Batch-Scan NPM, PyPI, Go, Maven & Crates.io for CVE/GHSA Advisories

Instantly scan hundreds of open-source packages for known vulnerabilities, CVEs, and security advisories. Built for DevSecOps pipelines, SBOM audits, dependency governance, and AI coding agents that must verify package safety before installation.

**Perfect for:** DevSecOps teams, SBOM auditors, security engineers, AI coding agents, compliance officers

---

## Key Features

- ✅ **5 Ecosystems** - npm, PyPI, Go modules, Maven, crates.io (Rust)
- ⚡ **Batch Scanning** - Query up to 100 packages in a single request
- 🎯 **CVE & GHSA Coverage** - Cross-referenced from NVD, GitHub Security Advisories, and ecosystem databases
- 📊 **Rich Advisory Data** - Severity scores, CVSS vectors, affected versions, fixed versions
- 🛡️ **SBOM-Ready** - Standardized output format for compliance and audit trails
- 🔄 **Real-Time Updates** - Synced daily from Google's OSV.dev vulnerability database
- 🤖 **MCP Native** - Purpose-built for AI agent integration and automated security gates

---

## MCP Use Case

**AI Coding Agent Dependency Check:**
```
Agent plans to install: ["lodash@4.17.21", "requests==2.28.0", "express@4.18.2"]
→ MCP tool batch-scans all three packages
→ Returns: lodash 4.17.21 has CVE-2021-23337 (High), fixed in 4.17.22
→ Agent blocks install, suggests safe version upgrade
```

**CI/CD Security Gate:**
```
Pipeline step scans package-lock.json dependencies
→ MCP tool finds 3 vulnerabilities in transitive deps
→ Pipeline fails with actionable remediation: "Upgrade foo to >=1.2.3"
```

---

## Input/Output JSON

### Input Schema
```json
{
  "package": [
    {
      "name": "lodash",
      "ecosystem": "npm",
      "version": "4.17.20"
    },
    {
      "name": "requests",
      "ecosystem": "PyPI",
      "version": "2.27.0"
    },
    {
      "name": "golang.org/x/text",
      "ecosystem": "Go",
      "version": "v0.3.0"
    }
  ]
}
```

### Output Schema
```json
{
  "results": [
    {
      "package": {
        "name": "lodash",
        "ecosystem": "npm",
        "version": "4.17.20"
      },
      "vulnerabilities": [
        {
          "id": "CVE-2021-23337",
          "aliases": ["GHSA-35jh-r3h4-6jhm"],
          "modified": "2023-05-15T12:00:00Z",
          "published": "2021-02-15T20:15:00Z",
          "severity": [
            {
              "type": "CVSS_V3",
              "score": "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H"
            }
          ],
          "summary": "Command injection in template function",
          "affected": {
            "package": {
              "name": "lodash",
              "ecosystem": "npm"
            },
            "ranges": [
              {
                "type": "SEMVER",
                "events": [
                  {"introduced": "0"},
                  {"fixed": "4.17.22"}
                ]
              }
            ]
          },
          "references": [
            "https://nvd.nist.gov/vuln/detail/CVE-2021-23337",
            "https://github.com/advisories/GHSA-35jh-r3h4-6jhm"
          ]
        }
      ]
    },
    {
      "package": {
        "name": "requests",
        "ecosystem": "PyPI",
        "version": "2.27.0"
      },
      "vulnerabilities": []
    }
  ]
}
```

---

## Pricing

| Plan | Requests/Month | Best For | Price |
|------|----------------|----------|-------|
| **Free** | 100 | Testing, personal projects | $0 |
| **Starter** | 10,000 | Small teams, individual agents | $29/mo |
| **Professional** | 100,000 | Growing companies, production apps | $199/mo |
| **Enterprise** | Unlimited | Large-scale deployments, white-label | Custom |

**Overage:** $0.005 per additional request • **Volume discounts available**

[Get API Key →](https://your-domain.com/osv-mcp) | [View Documentation →](https://your-domain.com/docs)

---

## FAQ

**Q: Which package ecosystems are supported?**  
A: npm (JavaScript), PyPI (Python), Go modules, Maven (Java), and crates.io (Rust). More ecosystems added based on demand.

**Q: How are vulnerabilities sourced?**  
A: We aggregate from Google's OSV.dev database, which cross-references NVD/CVE, GitHub Security Advisories, and ecosystem-specific databases (npm audit, PyPI Safety, Go vuln DB).

**Q: Can I scan private packages?**  
A: OSV.dev covers public packages. For private registry scanning, contact us about Enterprise plan with custom vulnerability feeds.

**Q: What's the difference between batch scanning and individual queries?**  
A: Batch endpoint accepts up to 100 packages per request—ideal for SBOM audits. Individual queries useful for real-time CI/CD gates.

**Q: Do you provide fixed version recommendations?**  
A: Yes—each vulnerability includes affected version ranges and fixed version events. Output shows exact SemVer ranges: `"fixed": "4.17.22"`.

**Q: Is there a web interface?**  
A: Yes—Professional and Enterprise plans include a web dashboard for scanning history, audit trails, and team management.

---

**📧 Support:** support@your-domain.com • **🐛 Status:** status.your-domain.com • **💬 Discord:** discord.gg/your-domain