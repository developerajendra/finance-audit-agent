"use strict";
/**
 * Observes and extracts output/result values from the calculator page.
 * Looks for computed results, summaries, and displayed values.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.observeOutputs = observeOutputs;
/**
 * Extracts output values from the calculator page.
 * Looks for result sections, computed values, and summary areas.
 */
async function observeOutputs(page) {
    console.log('[Browser] Observing output values...');
    const outputs = await page.evaluate(() => {
        const results = [];
        const seen = new Set();
        // Helper: detect unit from text
        function detectUnit(text) {
            if (text.includes('₹') || text.includes('Rs'))
                return '₹';
            if (text.includes('%'))
                return '%';
            if (text.toLowerCase().includes('year'))
                return 'years';
            if (text.toLowerCase().includes('month'))
                return 'months';
            return undefined;
        }
        // Strategy 1: Look for elements with result-related classes/IDs
        const resultSelectors = [
            '[class*="result"]', '[class*="output"]', '[class*="total"]',
            '[class*="emi"]', '[class*="amount"]', '[class*="value"]',
            '[id*="result"]', '[id*="output"]', '[id*="total"]',
            '[id*="emi"]', '[id*="amount"]',
            '.result', '.output', '.total', '.summary',
            '[data-result]', '[data-output]',
        ];
        resultSelectors.forEach(selector => {
            try {
                document.querySelectorAll(selector).forEach(el => {
                    const text = el.textContent?.trim() || '';
                    // Only capture elements with numeric values (likely computed results)
                    const hasNumber = /[\d,]+\.?\d*/.test(text);
                    if (hasNumber && text.length < 200 && !seen.has(text)) {
                        seen.add(text);
                        // Try to find a label
                        const parent = el.parentElement;
                        let label = '';
                        if (parent) {
                            const labelEl = parent.querySelector('label, span, p, h3, h4, h5, h6');
                            if (labelEl && labelEl !== el) {
                                label = labelEl.textContent?.trim() || '';
                            }
                        }
                        // If no label found, try the element itself if it has mixed content
                        if (!label) {
                            const parts = text.split(/[\d,]+\.?\d*/);
                            label = parts[0]?.trim() || el.getAttribute('class') || 'Output';
                        }
                        const cssSelector = el.id
                            ? `#${el.id}`
                            : el.className
                                ? `.${el.className.split(' ')[0]}`
                                : selector;
                        results.push({
                            label: label.replace(/[:\-]/g, '').trim() || 'Output',
                            value: text,
                            unit: detectUnit(text),
                            selector: cssSelector,
                        });
                    }
                });
            }
            catch {
                // Skip invalid selectors
            }
        });
        // Strategy 2: Look for large formatted numbers (likely output values)
        const allElements = document.querySelectorAll('span, div, p, h1, h2, h3, h4, h5, td');
        allElements.forEach(el => {
            const text = el.textContent?.trim() || '';
            // Match formatted currency values like ₹1,23,456 or Rs. 12,345.67
            const currencyMatch = text.match(/(?:₹|Rs\.?\s*)[\d,]+\.?\d*/);
            if (currencyMatch && text.length < 100 && !seen.has(text)) {
                seen.add(text);
                const parent = el.parentElement;
                let label = '';
                if (parent) {
                    const siblings = Array.from(parent.children);
                    const idx = siblings.indexOf(el);
                    if (idx > 0) {
                        label = siblings[idx - 1].textContent?.trim() || '';
                    }
                }
                results.push({
                    label: label || 'Computed Value',
                    value: text,
                    unit: '₹',
                    selector: el.id ? `#${el.id}` : 'span',
                });
            }
        });
        return results;
    });
    // Deduplicate by value
    const unique = outputs.filter((o, i, arr) => arr.findIndex((x) => x.value === o.value) === i);
    console.log(`[Browser] Found ${unique.length} output values`);
    return unique;
}
//# sourceMappingURL=observeOutputs.js.map