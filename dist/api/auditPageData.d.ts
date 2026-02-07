/**
 * Page Data Audit Orchestrator.
 * Opens a page in the browser, scrapes visible tables and data,
 * and uses AI reasoning to audit the financial data for discrepancies.
 */
export interface PageAuditInput {
    url: string;
    userMessage: string;
}
/**
 * Runs a page data audit: opens the page, scrapes tables, and uses AI to analyze.
 */
export declare function runPageDataAudit(input: PageAuditInput): Promise<string>;
//# sourceMappingURL=auditPageData.d.ts.map