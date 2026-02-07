# Finance Audit Agent

An AI-powered agent that audits finance calculator webpages for conceptual, behavioral, and calculation correctness. It works as a **black-box reviewer** - it only observes the webpage like a real user, without accessing source code or APIs.

## How It Works

```
AI Chatbot (personal-finance-ai)
        |
        | MCP tool call (stdio)
        v
Finance Audit Agent (this service)
        |
        v
Live Webpage (Playwright headless browser)
```

1. **Browser Automation**: Opens the calculator page in a headless Chromium browser using Playwright
2. **Observation**: Extracts all input fields (labels, types, values, units) and output/result values
3. **Mutation Testing**: Systematically changes inputs (increase rate, set to 0, etc.) and records how outputs change
4. **AI Reasoning**: Uses Gemini to:
   - Infer the calculator type (EMI, SIP, CAGR, etc.)
   - Reconstruct the likely formula from observed behavior
   - Detect logical/conceptual/behavioral issues
   - Suggest improvements
5. **Report**: Returns a structured audit report with confidence scores

## Architecture

```
src/
├── api/
│   └── audit.ts              # Main audit orchestrator
├── browser/
│   ├── openPage.ts            # Playwright page launcher
│   ├── observeInputs.ts       # Input field extraction
│   ├── observeOutputs.ts      # Output value extraction
│   └── mutateInputs.ts        # Input mutation & behavioral testing
├── reasoning/
│   ├── inferConcept.ts        # Calculator type inference
│   ├── inferFormula.ts        # Formula reconstruction
│   ├── detectIssues.ts        # Issue detection
│   └── suggestImprovements.ts # Improvement suggestions
├── mcp/
│   └── toolDefinition.ts      # MCP tool schema
├── types/
│   └── audit.ts               # TypeScript type definitions
├── index.ts                   # MCP server entry point (stdio)
└── httpServer.ts              # HTTP server for standalone use
```

## Setup

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Build TypeScript
npm run build
```

## Usage

### As MCP Server (recommended)

The agent runs as an MCP server over stdio, designed to be called from an AI chatbot:

```bash
npm start
# or
node dist/index.js
```

### As HTTP Server (standalone testing)

```bash
npm run start:http
# Server runs on http://localhost:3100

# Example request:
curl -X POST http://localhost:3100/audit \
  -H "Content-Type: application/json" \
  -d '{"url": "https://emicalculator.net", "calculator_hint": "emi"}'
```

## MCP Tool Schema

```json
{
  "name": "audit_finance_calculator",
  "description": "Audits a finance calculator webpage for correctness",
  "inputSchema": {
    "type": "object",
    "properties": {
      "url": { "type": "string", "description": "Calculator page URL" },
      "calculator_hint": { "type": "string", "description": "Optional: emi, sip, tax, cagr" }
    },
    "required": ["url"]
  }
}
```

## Integration with AI Chatbot

The personal-finance-ai chatbot integrates this agent via MCP. When a user asks to audit a calculator, the chatbot:

1. Detects the audit intent and extracts the URL
2. Connects to this MCP server via stdio
3. Calls the `audit_finance_calculator` tool
4. Rephrases the results in natural language

Example chatbot response:
> "I reviewed the EMI calculator on this page. Overall, the structure looks correct, but I noticed a potential issue with interest compounding. This could slightly understate the EMI. I'd recommend clarifying assumptions and aligning rounding with bank norms."

## Why Results Are Probabilistic

- The agent **cannot see the source code** - it only observes inputs and outputs
- Financial formulas may have subtle variations (rounding rules, compounding frequency)
- Some calculators use proprietary adjustments not visible from the UI
- The agent explicitly states its **confidence level** and **known unknowns**

## Limitations

- Cannot test calculators that require authentication or CAPTCHA
- Cannot interact with iframes or complex dynamic loading patterns
- Mutation testing is limited to numeric inputs (sliders, number fields)
- AI reasoning is based on standard finance principles - custom/proprietary formulas may not be fully understood
- Results should be treated as a professional opinion, not a guarantee

## Security

- Domain allowlist enforced (configurable via `ALLOWED_DOMAINS` env var)
- Read-only browsing (no form submissions, no cookies, no auth headers)
- No PII storage
- Headless browser with sandboxing
