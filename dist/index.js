"use strict";
/**
 * Finance Audit Agent - MCP Server Entry Point
 *
 * This is the main entry point that exposes the finance audit agent
 * as an MCP (Model Context Protocol) server over stdio transport.
 *
 * The server exposes a single tool: audit_finance_calculator
 * which audits a finance calculator webpage for correctness.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const audit_1 = require("./api/audit");
const auditPageData_1 = require("./api/auditPageData");
const toolDefinition_1 = require("./mcp/toolDefinition");
// Create the MCP server
const server = new index_js_1.Server({
    name: 'finance-audit-agent',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// Handle tools/list request
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [toolDefinition_1.auditToolDefinition, toolDefinition_1.pageAuditToolDefinition],
    };
});
// Handle tools/call request
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    // ─── Tool 1: audit_finance_calculator ───
    if (name === toolDefinition_1.AUDIT_TOOL_NAME) {
        const url = args?.url;
        const calculator_hint = args?.calculator_hint;
        if (!url) {
            return {
                content: [{ type: 'text', text: 'Error: url parameter is required' }],
                isError: true,
            };
        }
        console.error(`[MCP] Received calculator audit request for: ${url}`);
        try {
            const result = await (0, audit_1.runAudit)({ url, calculator_hint });
            const summary = formatAuditSummary(result);
            return { content: [{ type: 'text', text: summary }] };
        }
        catch (error) {
            console.error(`[MCP] Calculator audit failed:`, error);
            return {
                content: [{
                        type: 'text',
                        text: `Audit failed: ${error.message || 'Unknown error'}. This may be due to the page not loading correctly or an unsupported calculator format.`,
                    }],
                isError: true,
            };
        }
    }
    // ─── Tool 2: audit_page_data ───
    if (name === toolDefinition_1.PAGE_AUDIT_TOOL_NAME) {
        const url = args?.url;
        const userMessage = args?.user_message;
        if (!url) {
            return {
                content: [{ type: 'text', text: 'Error: url parameter is required' }],
                isError: true,
            };
        }
        if (!userMessage) {
            return {
                content: [{ type: 'text', text: 'Error: user_message parameter is required' }],
                isError: true,
            };
        }
        console.error(`[MCP] Received page data audit request for: ${url}`);
        try {
            const report = await (0, auditPageData_1.runPageDataAudit)({ url, userMessage });
            return { content: [{ type: 'text', text: report }] };
        }
        catch (error) {
            console.error(`[MCP] Page data audit failed:`, error);
            return {
                content: [{
                        type: 'text',
                        text: `Page audit failed: ${error.message || 'Unknown error'}. The page may not have loaded correctly or no tables were found.`,
                    }],
                isError: true,
            };
        }
    }
    // Unknown tool
    return {
        content: [{ type: 'text', text: `Unknown tool: ${name}` }],
        isError: true,
    };
});
/**
 * Formats the audit result into a readable summary.
 */
function formatAuditSummary(result) {
    const lines = [];
    lines.push(`## Finance Calculator Audit Report`);
    lines.push('');
    lines.push(`**Calculator Type:** ${result.calculatorType}`);
    lines.push(`**Confidence:** ${(result.confidence * 100).toFixed(0)}%`);
    lines.push(`**Conceptually Correct:** ${result.conceptualCorrectness ? 'Yes' : 'No'}`);
    lines.push('');
    if (result.inferredFormula) {
        lines.push(`**Inferred Formula:** ${result.inferredFormula}`);
        lines.push('');
    }
    if (result.issues.length > 0) {
        lines.push(`### Issues Found (${result.issues.length})`);
        result.issues.forEach((issue, i) => {
            lines.push(`${i + 1}. **[${issue.severity}]** ${issue.description}`);
            lines.push(`   Impact: ${issue.impact}`);
        });
        lines.push('');
    }
    else {
        lines.push(`### No Issues Found`);
        lines.push('The calculator appears to be functioning correctly based on observed behavior.');
        lines.push('');
    }
    if (result.suggestions.length > 0) {
        lines.push(`### Suggestions`);
        result.suggestions.forEach((s, i) => {
            lines.push(`${i + 1}. ${s}`);
        });
        lines.push('');
    }
    if (result.assumptions.length > 0) {
        lines.push(`### Assumptions Made`);
        result.assumptions.forEach((a) => {
            lines.push(`- ${a}`);
        });
        lines.push('');
    }
    if (result.limitations.length > 0) {
        lines.push(`### Audit Limitations`);
        result.limitations.forEach((l) => {
            lines.push(`- ${l}`);
        });
        lines.push('');
    }
    // Observed data summary
    lines.push(`### Observed Data`);
    lines.push(`- **Inputs:** ${result.observedInputs.length} fields detected`);
    result.observedInputs.forEach((input) => {
        lines.push(`  - ${input.label}: ${input.value} ${input.unit || ''}`);
    });
    lines.push(`- **Outputs:** ${result.observedOutputs.length} values detected`);
    result.observedOutputs.slice(0, 5).forEach((output) => {
        lines.push(`  - ${output.label}: ${output.value}`);
    });
    lines.push(`- **Mutation Tests:** ${result.mutationResults.length} tests performed`);
    return lines.join('\n');
}
// Start the server with stdio transport
async function main() {
    console.error('[MCP] Starting Finance Audit Agent MCP Server...');
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error('[MCP] Finance Audit Agent MCP Server is running');
}
main().catch((error) => {
    console.error('[MCP] Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map