# US Public Data Intel — 1-URL Unified MCP Gateway (`mcp-gateway`)

Single Streamable HTTP MCP endpoint aggregating all **45 live tools** across all **8 US Public Data Intel Cloudflare Workers** using zero-hop Service Bindings. No API key is required.

- **MCP Endpoint:** `https://mcp-gateway.usb2bintel.workers.dev/mcp`
- **Server Card:** `https://mcp-gateway.usb2bintel.workers.dev/.well-known/mcp/server-card.json`
- **Health JSON:** `https://mcp-gateway.usb2bintel.workers.dev/health`
- **Portfolio Hub:** `https://intel-hub.usb2bintel.workers.dev/`
- **Official MCP Registry:** `io.github.Drewwerd33/us-intel-mcp-gateway`
- **Glama connector listing:** [US Public Data Intel MCP Gateway on Glama](https://glama.ai/mcp/connectors/io.github.Drewwerd33/us-intel-mcp-gateway) — browse the tools, see the quality score, and test the server online with MCP Inspector.

## Tools (45)

| Worker | Tools |
|---|---|
| US B2B Intel | SEC Form D, 8-K, 13F holdings, Form 4 insider trades, USASpending contracts, ATS jobs, FDA recalls, Federal Register, ClinicalTrials.gov |
| US Legal & Regulatory | DOJ press releases, CFPB complaints, CPSC recalls, Federal Register rules, FDA enforcement |
| US Macro, Treasury & SEC XBRL | Treasury debt, Treasury rates, FDIC banks, SEC XBRL company facts, World Bank indicators |
| US Science & Health | PubMed, OpenAlex/Crossref, ClinicalTrials.gov, CMS NPI providers, bioRxiv/medRxiv |
| US Dev, Cybersecurity & OSS | NIST NVD CVEs, npm, PyPI, crates.io, Docker Hub |
| US Geo, Weather & Climate | NOAA/NWS alerts, USGS earthquakes, OpenFEMA disasters, NWS forecasts, US Census geocoding |
| US Transport & Space Weather | NHTSA recalls, VIN decoder, FAA airport status, live ADS-B flights, NOAA SWPC space weather |
| US Agri, Food & Commerce | openFDA food recalls, food adverse events, animal/vet events, food barcode lookup, ECB FX rates |

## Connect from Cursor, Claude Desktop & VS Code

### Cursor

Add to `.cursor/mcp.json` in your project (or `~/.cursor/mcp.json` for all projects):

```json
{
  "mcpServers": {
    "us-intel-gateway": {
      "url": "https://mcp-gateway.usb2bintel.workers.dev/mcp"
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json` (**Settings → Developer → Edit Config**; uses the `mcp-remote` bridge, needs Node.js), then restart Claude Desktop:

```json
{
  "mcpServers": {
    "us-intel-gateway": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp-gateway.usb2bintel.workers.dev/mcp"]
    }
  }
}
```

### VS Code (GitHub Copilot agent mode)

Add to `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "us-intel-gateway": {
      "type": "http",
      "url": "https://mcp-gateway.usb2bintel.workers.dev/mcp"
    }
  }
}
```

## SDKs

The [US Public Data Intel SDK](https://github.com/Drewwerd33/us-intel-sdk) (zero-dependency TypeScript + Python) calls the gateway and exports OpenAI / Anthropic tool schemas for agent loops.

## Need high-volume REST API access?

The gateway is free and keyless for interactive and light use. For production REST integrations with higher monthly quotas, usage dashboards, and API-key management, use the **[US Corporate and Gov Intel API on RapidAPI](https://rapidapi.com/usb2bintel/api/us-corporate-and-gov-intel2)** (Basic $0/mo, Pro $9/mo, Ultra $29/mo). To explore every API interactively, visit the **[US Public Data Intel Hub](https://intel-hub.usb2bintel.workers.dev/)**.

## License

MIT
