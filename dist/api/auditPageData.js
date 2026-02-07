"use strict";
/**
 * Page Data Audit Orchestrator.
 * Opens a page in the browser, scrapes visible tables and data,
 * and uses AI reasoning to audit the financial data for discrepancies.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.runPageDataAudit = runPageDataAudit;
const openPage_1 = require("../browser/openPage");
const scrapeTables_1 = require("../browser/scrapeTables");
const generative_ai_1 = require("@google/generative-ai");
const GEMINI_API_KEY = process.env.AI_CHAT_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
/**
 * Runs a page data audit: opens the page, scrapes tables, and uses AI to analyze.
 */
async function runPageDataAudit(input) {
    const { url, userMessage } = input;
    console.log(`\n${'='.repeat(60)}`);
    console.log(`PAGE DATA AUDIT - Starting`);
    console.log(`URL: ${url}`);
    console.log(`User: ${userMessage}`);
    console.log(`${'='.repeat(60)}\n`);
    const startTime = Date.now();
    // Step 1: Open the page
    console.log('[PageAudit] Step 1/3: Opening page...');
    const { browser, page } = await (0, openPage_1.openPage)(url);
    try {
        // Step 2: Scrape tables and data from the DOM
        console.log('[PageAudit] Step 2/3: Scraping tables and data...');
        const scrapeResult = await (0, scrapeTables_1.scrapeTables)(page);
        // Step 3: AI analysis of scraped data
        console.log('[PageAudit] Step 3/3: AI analysis...');
        const auditReport = await analyzeScrapedData(scrapeResult, userMessage);
        const duration = Date.now() - startTime;
        console.log(`\n[PageAudit] Audit completed in ${(duration / 1000).toFixed(1)}s`);
        return auditReport;
    }
    finally {
        await browser.close();
        console.log('[Browser] Browser closed');
    }
}
/**
 * Formats the scraped data and sends it to Gemini for financial audit analysis.
 */
async function analyzeScrapedData(scrapeResult, userMessage) {
    const genAI = new generative_ai_1.GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: `You are a meticulous financial auditor. You have been given data scraped directly from a personal finance application's UI. Your job is to analyze the visible data for discrepancies, calculation errors, and improvement opportunities. Be specific — reference exact row numbers, column names, and values.`,
    });
    // Format scraped data for the prompt
    let dataSection = '';
    dataSection += `## Page Information\n`;
    dataSection += `- **Title:** ${scrapeResult.pageTitle}\n`;
    dataSection += `- **URL:** ${scrapeResult.url}\n`;
    dataSection += `- **Main Heading:** ${scrapeResult.pageHeading || 'N/A'}\n\n`;
    // Summary cards
    if (scrapeResult.summaryCards.length > 0) {
        dataSection += `## Summary/Stats Cards\n`;
        dataSection += `| Label | Value |\n|-------|-------|\n`;
        scrapeResult.summaryCards.forEach((card) => {
            dataSection += `| ${card.label} | ${card.value} |\n`;
        });
        dataSection += '\n';
    }
    // Tables
    if (scrapeResult.tables.length > 0) {
        scrapeResult.tables.forEach((table, idx) => {
            dataSection += `## Table ${idx + 1}: ${table.sectionTitle || 'Untitled'}\n`;
            if (table.headers.length > 0) {
                dataSection += `| ${table.headers.join(' | ')} |\n`;
                dataSection += `| ${table.headers.map(() => '---').join(' | ')} |\n`;
            }
            table.rows.forEach((row, rowIdx) => {
                dataSection += `| ${row.join(' | ')} |\n`;
            });
            dataSection += `\n*${table.rows.length} rows total*\n\n`;
        });
    }
    else {
        dataSection += `## No HTML Tables Found\n`;
        dataSection += `The page may use a card/grid layout instead of tables.\n\n`;
        dataSection += `## Visible Page Content (excerpt)\n`;
        dataSection += `\`\`\`\n${scrapeResult.visibleText.substring(0, 3000)}\n\`\`\`\n\n`;
    }
    const prompt = `You are auditing financial data scraped DIRECTLY from a personal finance application's web page. The user is currently viewing this page in their browser.

## SCRAPED PAGE DATA
${dataSection}

## AUDIT INSTRUCTIONS
1. **Calculation Verification**: Check if totals, sums, percentages, and derived values shown in the tables and summary cards are mathematically correct.
2. **Data Consistency**: Verify that values across different tables/cards are consistent with each other.
3. **Missing or Incomplete Data**: Flag any rows with missing critical fields (amounts, dates, rates).
4. **Financial Logic**: Check for financial discrepancies — e.g., P&L not matching (current value - invested value), interest rates that seem wrong, impossible percentages, etc.
5. **Anomalies**: Spot unusual values, outliers, negative values where positives are expected, etc.
6. **Improvement Suggestions**: Provide concrete, actionable recommendations based on the data.

## RESPONSE FORMAT
Respond with a structured markdown audit report:
- Reference specific rows by row number and data values
- Use severity levels: 🔴 High, 🟡 Medium, 🟢 Low
- Use tables to show discrepancies where useful
- Be specific about which table and which row you're referring to
- End with actionable recommendations

## USER'S SPECIFIC REQUEST
"${userMessage}"

Focus your analysis on what the user is asking for. If they mention "top 2 rows" or specific rows, analyze exactly those rows in detail.`;
    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    }
    catch (err) {
        console.error('[PageAudit] AI analysis failed:', err);
        return `Audit analysis failed: ${err.message || 'Unknown error'}. The page data was scraped successfully but AI analysis could not be completed.`;
    }
}
//# sourceMappingURL=auditPageData.js.map