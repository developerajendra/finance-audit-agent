/**
 * Opens a webpage using Playwright in headless mode.
 * Validates the URL against the domain allowlist for security.
 */
import { Browser, Page } from 'playwright';
/**
 * Opens a page in a headless browser and returns both the browser and page instances.
 * The caller is responsible for closing the browser when done.
 */
export declare function openPage(url: string): Promise<{
    browser: Browser;
    page: Page;
}>;
//# sourceMappingURL=openPage.d.ts.map