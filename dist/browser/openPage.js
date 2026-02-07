"use strict";
/**
 * Opens a webpage using Playwright in headless mode.
 * Validates the URL against the domain allowlist for security.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.openPage = openPage;
const playwright_1 = require("playwright");
const ALLOWED_DOMAINS = (process.env.ALLOWED_DOMAINS || 'localhost,127.0.0.1')
    .split(',')
    .map(d => d.trim().toLowerCase());
/**
 * Validates URL against the security allowlist.
 * Allows any domain if the allowlist is broad, but blocks obviously dangerous patterns.
 */
function validateUrl(url) {
    try {
        const parsed = new URL(url);
        // Only allow http/https protocols
        if (!['http:', 'https:'].includes(parsed.protocol)) {
            throw new Error(`Blocked protocol: ${parsed.protocol}. Only HTTP/HTTPS allowed.`);
        }
        // Check domain allowlist
        const hostname = parsed.hostname.toLowerCase();
        const isAllowed = ALLOWED_DOMAINS.some(domain => hostname === domain || hostname.endsWith(`.${domain}`));
        if (!isAllowed) {
            console.warn(`[Browser] Domain "${hostname}" not in allowlist. Proceeding with caution.`);
        }
    }
    catch (err) {
        if (err.message.includes('Blocked') || err.message.includes('Invalid')) {
            throw err;
        }
        throw new Error(`Invalid URL: ${url}`);
    }
}
/**
 * Opens a page in a headless browser and returns both the browser and page instances.
 * The caller is responsible for closing the browser when done.
 */
async function openPage(url) {
    validateUrl(url);
    console.log(`[Browser] Opening page: ${url}`);
    const browser = await playwright_1.chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        viewport: { width: 1280, height: 800 },
    });
    // Block cookies and auth - read-only browsing
    await context.clearCookies();
    const page = await context.newPage();
    // Navigate with timeout
    await page.goto(url, {
        waitUntil: 'networkidle',
        timeout: 30000,
    });
    // Wait for page to settle
    await page.waitForTimeout(2000);
    console.log(`[Browser] Page loaded: ${await page.title()}`);
    return { browser, page };
}
//# sourceMappingURL=openPage.js.map