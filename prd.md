Role & Goal

You are a senior full-stack architect + AI systems engineer.

Build an independent AI Finance Audit Agent that:

Audits a live finance calculator webpage

Works as a black-box reviewer

Does NOT access internal source code or APIs

Only observes the webpage like a real user

Understands the financial concept

Detects logical / conceptual / behavioral issues

Suggests improvements and fixes

Can be invoked from an existing AI chatbot via an MCP-style tool interface

The system must be production-grade, explainable, and modular.

Core Constraints (NON-NEGOTIABLE)

❌ Do not reuse internal calculation logic

❌ Do not import frontend or backend code

❌ Do not assume formulas are correct

✅ Only use browser automation + observation

✅ AI must reason, not guess

✅ Output must clearly state confidence and uncertainty

High-Level Architecture

Create a separate Node.js service with the following responsibilities:

AI Chatbot (existing app)
        |
        | MCP-style tool call (HTTP)
        v
Finance Audit Agent Service
        |
        v
Live Webpage (Playwright)


The chatbot acts as an orchestrator, not an auditor.

Technology Stack

Node.js (TypeScript)

Playwright (headless Chromium)

Gemini  (reasoning + explanation)

Express (or Fastify) API

MCP-style tool schema (JSON-based)

No database required initially

Folder Structure (MANDATORY)
finance-audit-agent/
├── src/
│   ├── api/
│   │   └── audit.ts
│   ├── browser/
│   │   ├── openPage.ts
│   │   ├── observeInputs.ts
│   │   ├── observeOutputs.ts
│   │   └── mutateInputs.ts
│   ├── reasoning/
│   │   ├── inferConcept.ts
│   │   ├── inferFormula.ts
│   │   ├── detectIssues.ts
│   │   └── suggestImprovements.ts
│   ├── mcp/
│   │   └── toolDefinition.ts
│   ├── types/
│   │   └── audit.ts
│   └── index.ts
├── package.json
└── README.md

MCP-Style Tool Contract

Expose the audit agent as a tool with this schema:

{
  "name": "audit_finance_calculator",
  "description": "Audits a finance calculator webpage for conceptual, behavioral, and calculation correctness",
  "input_schema": {
    "type": "object",
    "properties": {
      "url": { "type": "string" },
      "calculator_hint": {
        "type": "string",
        "description": "Optional hint like emi, sip, tax, cagr"
      }
    },
    "required": ["url"]
  }
}

API Requirements

Create a POST endpoint:

POST /audit


Input

{
  "url": "https://example.com/emi",
  "calculator_hint": "emi"
}


Output

{
  "calculatorType": "EMI",
  "confidence": 0.87,
  "conceptualCorrectness": true,
  "issues": [
    {
      "severity": "High",
      "description": "Interest appears to be compounded yearly while EMI implies monthly compounding",
      "impact": "Underestimates EMI by ~4–6%"
    }
  ],
  "suggestions": [
    "Explicitly mention compounding frequency",
    "Add EMI formula tooltip",
    "Show total interest payable"
  ],
  "limitations": [
    "Exact bank rounding rules could not be inferred"
  ]
}

Browser Observation Requirements

Using Playwright, the agent must:

Load the page in headless mode

Extract:

Input labels

Units (₹, %, years, months)

Default values

Output values

Take a screenshot

Mutate inputs:

Increase rate

Increase tenure

Set rate = 0

Set tenure = 0

Observe output changes and trends

Reasoning Requirements

Use the LLM only for reasoning, not raw math.

The agent must:

Infer the financial concept (EMI, SIP, CAGR, etc.)

Reconstruct a likely formula based on behavior

Validate monotonic trends (e.g., higher rate → higher EMI)

Detect logical contradictions

Identify missing assumptions

Highlight UX and trust issues

The agent must express:

Confidence score

Known unknowns

Assumptions made

Prompting Rules for LLM

Every reasoning call must include:

Observed inputs

Observed outputs

Behavioral deltas

Industry-standard finance assumptions

Example instruction:

You are a financial calculation auditor.

Do not assume correctness.

Base your reasoning only on observed behavior and standard finance principles.

If something cannot be inferred, explicitly say so.

Chatbot Integration (IMPORTANT)

The existing chatbot must:

Detect audit intent

Call this tool

Rephrase results in natural language

Never claim 100% certainty

Example chatbot response style:

“I reviewed the EMI calculator on this page.

Overall, the structure looks correct, but I noticed a potential issue with interest compounding.
This could slightly understate the EMI.

I’d recommend clarifying assumptions and aligning rounding with bank norms.”

Security Constraints

Allowlist domains

No cookies or auth headers

Read-only browsing

No form submissions

No PII storage

Documentation

Include a README explaining:

How the agent works

Its limitations

Why results are probabilistic

How to integrate with an AI chatbot

Final Instruction

Produce:

Clean, readable TypeScript code

Clear separation of concerns

Inline comments explaining reasoning steps

Sensible defaults

No over-engineering