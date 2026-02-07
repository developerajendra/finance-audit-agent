/**
 * Scrapes tables and financial data sections from a page using Playwright.
 * Designed to extract visible table data from the personal-finance app's UI.
 */
import { Page } from 'playwright';
/** A scraped table with headers and row data */
export interface ScrapedTable {
    /** Section heading or table caption, if found */
    sectionTitle: string;
    /** Column headers */
    headers: string[];
    /** Each row is an array of cell values */
    rows: string[][];
}
/** Full page scrape result */
export interface PageScrapeResult {
    /** Page title */
    pageTitle: string;
    /** Current URL */
    url: string;
    /** The main heading/section visible on the page */
    pageHeading: string;
    /** All tables found on the page */
    tables: ScrapedTable[];
    /** Summary/stat cards found (key-value pairs) */
    summaryCards: {
        label: string;
        value: string;
    }[];
    /** Raw visible text of the main content area (truncated) */
    visibleText: string;
}
/**
 * Scrapes all visible tables, summary cards, and headings from a page.
 * Works with the personal-finance app's UI structure.
 */
export declare function scrapeTables(page: Page): Promise<PageScrapeResult>;
//# sourceMappingURL=scrapeTables.d.ts.map