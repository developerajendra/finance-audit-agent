"use strict";
/**
 * MCP Tool Definitions for the Finance Audit Agent.
 * Defines the tool schemas that the MCP server exposes.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageAuditToolDefinition = exports.PAGE_AUDIT_TOOL_DESCRIPTION = exports.PAGE_AUDIT_TOOL_NAME = exports.auditToolDefinition = exports.AUDIT_TOOL_DESCRIPTION = exports.AUDIT_TOOL_NAME = exports.auditToolInputSchema = void 0;
const zod_1 = require("zod");
// ─── Tool 1: audit_finance_calculator ───────────────────────────────────────
/** Zod schema for the audit tool input */
exports.auditToolInputSchema = zod_1.z.object({
    url: zod_1.z.string().url().describe('The URL of the finance calculator webpage to audit'),
    calculator_hint: zod_1.z
        .string()
        .optional()
        .describe('Optional hint about the calculator type, e.g., "emi", "sip", "tax", "cagr", "fd", "ppf"'),
});
/** Tool name */
exports.AUDIT_TOOL_NAME = 'audit_finance_calculator';
/** Tool description */
exports.AUDIT_TOOL_DESCRIPTION = 'Audits a finance calculator webpage for conceptual, behavioral, and calculation correctness. ' +
    'Opens the page in a browser, observes inputs/outputs, mutates values to test behavior, ' +
    'and uses AI reasoning to detect issues and suggest improvements.';
/** MCP-style tool definition (JSON schema format) */
exports.auditToolDefinition = {
    name: exports.AUDIT_TOOL_NAME,
    description: exports.AUDIT_TOOL_DESCRIPTION,
    inputSchema: {
        type: 'object',
        properties: {
            url: {
                type: 'string',
                description: 'The URL of the finance calculator webpage to audit',
            },
            calculator_hint: {
                type: 'string',
                description: 'Optional hint about the calculator type, e.g., "emi", "sip", "tax", "cagr", "fd", "ppf"',
            },
        },
        required: ['url'],
    },
};
// ─── Tool 2: audit_page_data ────────────────────────────────────────────────
/** Tool name for page data auditing */
exports.PAGE_AUDIT_TOOL_NAME = 'audit_page_data';
/** Tool description for page data auditing */
exports.PAGE_AUDIT_TOOL_DESCRIPTION = 'Scrapes the currently visible page in the personal finance app and audits the financial data ' +
    'shown in tables, cards, and grids. Opens the page URL in a headless browser, extracts all ' +
    'visible table data from the DOM, and uses AI reasoning to find discrepancies, calculation ' +
    'errors, and improvement areas.';
/** MCP-style tool definition for page data auditing */
exports.pageAuditToolDefinition = {
    name: exports.PAGE_AUDIT_TOOL_NAME,
    description: exports.PAGE_AUDIT_TOOL_DESCRIPTION,
    inputSchema: {
        type: 'object',
        properties: {
            url: {
                type: 'string',
                description: 'The full URL of the page to scrape and audit (e.g., http://localhost:3000/portfolio/investments)',
            },
            user_message: {
                type: 'string',
                description: 'The user\'s original question or request about the page data (e.g., "evaluate top 2 rows from the table")',
            },
        },
        required: ['url', 'user_message'],
    },
};
//# sourceMappingURL=toolDefinition.js.map