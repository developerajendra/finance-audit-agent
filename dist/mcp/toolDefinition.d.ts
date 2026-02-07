/**
 * MCP Tool Definitions for the Finance Audit Agent.
 * Defines the tool schemas that the MCP server exposes.
 */
import { z } from 'zod';
/** Zod schema for the audit tool input */
export declare const auditToolInputSchema: z.ZodObject<{
    url: z.ZodString;
    calculator_hint: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    url: string;
    calculator_hint?: string | undefined;
}, {
    url: string;
    calculator_hint?: string | undefined;
}>;
/** Tool name */
export declare const AUDIT_TOOL_NAME = "audit_finance_calculator";
/** Tool description */
export declare const AUDIT_TOOL_DESCRIPTION: string;
/** MCP-style tool definition (JSON schema format) */
export declare const auditToolDefinition: {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            url: {
                type: string;
                description: string;
            };
            calculator_hint: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
};
/** Tool name for page data auditing */
export declare const PAGE_AUDIT_TOOL_NAME = "audit_page_data";
/** Tool description for page data auditing */
export declare const PAGE_AUDIT_TOOL_DESCRIPTION: string;
/** MCP-style tool definition for page data auditing */
export declare const pageAuditToolDefinition: {
    name: string;
    description: string;
    inputSchema: {
        type: "object";
        properties: {
            url: {
                type: string;
                description: string;
            };
            user_message: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
};
//# sourceMappingURL=toolDefinition.d.ts.map