"use strict";
/**
 * HTTP Server for standalone use of the Finance Audit Agent.
 * Provides a POST /audit endpoint for direct HTTP access.
 * Use this for testing or when MCP transport is not needed.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const audit_1 = require("./api/audit");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3100;
app.use(express_1.default.json());
// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'finance-audit-agent' });
});
// Main audit endpoint
app.post('/audit', async (req, res) => {
    try {
        const { url, calculator_hint } = req.body;
        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }
        console.log(`[HTTP] Audit request for: ${url}`);
        const result = await (0, audit_1.runAudit)({ url, calculator_hint });
        res.json(result);
    }
    catch (error) {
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
//# sourceMappingURL=httpServer.js.map