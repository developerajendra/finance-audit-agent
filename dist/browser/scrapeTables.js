"use strict";
/**
 * Scrapes tables and financial data sections from a page using Playwright.
 * Designed to extract visible table data from the personal-finance app's UI.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeTables = scrapeTables;
/**
 * Scrapes all visible tables, summary cards, and headings from a page.
 * Works with the personal-finance app's UI structure.
 */
async function scrapeTables(page) {
    console.log('[Scraper] Extracting tables and data from page...');
    const result = await page.evaluate(() => {
        // Helper: get visible text content, trimmed
        const getText = (el) => el?.textContent?.trim().replace(/\s+/g, ' ') || '';
        // 1. Page title and heading
        const pageTitle = document.title || '';
        const url = window.location.href;
        // Try to find the main heading
        const h1 = document.querySelector('h1');
        const h2 = document.querySelector('main h2, [role="main"] h2, .content h2');
        const pageHeading = getText(h1) || getText(h2) || '';
        // 2. Extract all HTML tables
        const tables = [];
        const tableElements = document.querySelectorAll('table');
        tableElements.forEach((table) => {
            // Find section title: look for a heading before this table
            let sectionTitle = '';
            let prev = table.previousElementSibling;
            for (let i = 0; i < 5 && prev; i++) {
                if (['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(prev.tagName)) {
                    sectionTitle = getText(prev);
                    break;
                }
                // Also check if parent has a heading
                prev = prev.previousElementSibling;
            }
            // Also check parent containers for headings
            if (!sectionTitle) {
                const parent = table.closest('section, .card, [class*="card"], [class*="panel"], [class*="section"]');
                if (parent) {
                    const heading = parent.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"], [class*="heading"]');
                    sectionTitle = getText(heading);
                }
            }
            // Extract headers
            const headers = [];
            const headerRow = table.querySelector('thead tr') || table.querySelector('tr:first-child');
            if (headerRow) {
                headerRow.querySelectorAll('th, td').forEach((cell) => {
                    headers.push(getText(cell));
                });
            }
            // Extract rows (skip header row if it was in tbody)
            const rows = [];
            const bodyRows = table.querySelectorAll('tbody tr');
            if (bodyRows.length > 0) {
                bodyRows.forEach((row) => {
                    const cells = [];
                    row.querySelectorAll('td, th').forEach((cell) => {
                        cells.push(getText(cell));
                    });
                    if (cells.some((c) => c.length > 0)) {
                        rows.push(cells);
                    }
                });
            }
            else {
                // No tbody — skip first row (headers) and get remaining
                const allRows = table.querySelectorAll('tr');
                for (let i = 1; i < allRows.length; i++) {
                    const cells = [];
                    allRows[i].querySelectorAll('td, th').forEach((cell) => {
                        cells.push(getText(cell));
                    });
                    if (cells.some((c) => c.length > 0)) {
                        rows.push(cells);
                    }
                }
            }
            if (headers.length > 0 || rows.length > 0) {
                tables.push({ sectionTitle, headers, rows });
            }
        });
        // 3. Also check for grid/list-based data layouts (div-based tables)
        // Look for common patterns like data grids, cards with repeated structures
        const gridContainers = document.querySelectorAll('[class*="grid"], [class*="data-table"], [class*="list-view"], [role="grid"], [role="table"]');
        gridContainers.forEach((grid) => {
            // Skip if it's an actual HTML table (already handled above)
            if (grid.tagName === 'TABLE')
                return;
            // Check for role="row" patterns
            const gridRows = grid.querySelectorAll('[role="row"]');
            if (gridRows.length > 1) {
                let sectionTitle = '';
                const parent = grid.closest('section, .card, [class*="card"], [class*="panel"]');
                if (parent) {
                    const heading = parent.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"]');
                    sectionTitle = getText(heading);
                }
                const headers = [];
                const rows = [];
                gridRows.forEach((row, idx) => {
                    const cells = [];
                    row.querySelectorAll('[role="columnheader"], [role="cell"], [role="gridcell"]').forEach((cell) => {
                        cells.push(getText(cell));
                    });
                    if (idx === 0 && row.querySelector('[role="columnheader"]')) {
                        headers.push(...cells);
                    }
                    else if (cells.some((c) => c.length > 0)) {
                        rows.push(cells);
                    }
                });
                if (headers.length > 0 || rows.length > 0) {
                    tables.push({ sectionTitle, headers, rows });
                }
            }
        });
        // 4. Extract summary/stat cards (key-value displays)
        const summaryCards = [];
        const statElements = document.querySelectorAll('[class*="stat"], [class*="summary"], [class*="metric"], [class*="kpi"], [class*="card"]');
        statElements.forEach((el) => {
            // Look for label-value pairs within the element
            const label = el.querySelector('[class*="label"], [class*="title"], [class*="name"], dt, small, span:first-child, p:first-child');
            const value = el.querySelector('[class*="value"], [class*="amount"], [class*="number"], dd, strong, [class*="total"]');
            if (label && value) {
                const labelText = getText(label);
                const valueText = getText(value);
                if (labelText && valueText && labelText !== valueText) {
                    summaryCards.push({ label: labelText, value: valueText });
                }
            }
        });
        // 5. Get visible text content of main area (truncated)
        const mainContent = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
        const visibleText = getText(mainContent).substring(0, 5000);
        return {
            pageTitle,
            url,
            pageHeading,
            tables,
            summaryCards,
            visibleText,
        };
    });
    console.log(`[Scraper] Found: ${result.tables.length} tables, ${result.summaryCards.length} summary cards`);
    result.tables.forEach((t, i) => {
        console.log(`  Table ${i + 1}: "${t.sectionTitle || 'Untitled'}" — ${t.headers.length} cols, ${t.rows.length} rows`);
    });
    return result;
}
//# sourceMappingURL=scrapeTables.js.map