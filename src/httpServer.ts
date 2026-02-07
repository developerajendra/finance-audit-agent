/**
 * HTTP Server for standalone use of the Finance Audit Agent.
 * Provides a POST /audit endpoint for direct HTTP access.
 * Use this for testing or when MCP transport is not needed.
 */

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import { runAudit } from './api/audit';
import { AuditInput } from './types/audit';

const app = express();
const PORT = process.env.PORT || 3100;

app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'finance-audit-agent' });
});

// Main audit endpoint
app.post('/audit', async (req, res) => {
  try {
    const { url, calculator_hint } = req.body as AuditInput;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    console.log(`[HTTP] Audit request for: ${url}`);
    const result = await runAudit({ url, calculator_hint });

    res.json(result);
  } catch (error: any) {
    console.error('[HTTP] Audit error:', error);
    res.status(500).json({
      error: error.message || 'Audit failed',
      details: 'The audit could not be completed. The page may not have loaded correctly.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`[HTTP] Finance Audit Agent running on http://localhost:${PORT}`);
  console.log(`[HTTP] POST /audit to start an audit`);
});
