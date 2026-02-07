"use strict";
/**
 * Observes and extracts all input fields from the calculator page.
 * Identifies labels, types, values, units, and ranges.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.observeInputs = observeInputs;
/**
 * Extracts all input fields from the page that are relevant to a finance calculator.
 * Looks for number inputs, range sliders, text inputs, and select dropdowns.
 */
async function observeInputs(page) {
    console.log('[Browser] Observing input fields...');
    const inputs = await page.evaluate(() => {
        const results = [];
        // Helper: find the label for an input element
        function findLabel(el) {
            // Check for associated label via 'for' attribute
            const id = el.getAttribute('id');
            if (id) {
                const label = document.querySelector(`label[for="${id}"]`);
                if (label && label.textContent)
                    return label.textContent.trim();
            }
            // Check parent elements for label
            let parent = el.parentElement;
            for (let i = 0; i < 5 && parent; i++) {
                const label = parent.querySelector('label');
                if (label && label.textContent)
                    return label.textContent.trim();
                // Check for text in heading or span before the input
                const textEl = parent.querySelector('h1, h2, h3, h4, h5, h6, span, p, div.label, .label');
                if (textEl && textEl.textContent && textEl !== el)
                    return textEl.textContent.trim();
                parent = parent.parentElement;
            }
            // Check aria-label or placeholder
            return el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || 'Unknown';
        }
        // Helper: detect unit from surrounding text
        function detectUnit(el) {
            const parent = el.parentElement;
            if (!parent)
                return undefined;
            const text = parent.textContent || '';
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
        // Find all input elements (number, range, text)
        const inputEls = document.querySelectorAll('input[type="number"], input[type="range"], input[type="text"], input:not([type])');
        inputEls.forEach((el) => {
            const input = el;
            // Skip hidden, submit, button types
            if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button')
                return;
            // Skip search inputs
            if (input.type === 'search' || input.name?.includes('search'))
                return;
            const selector = input.id
                ? `#${input.id}`
                : input.name
                    ? `input[name="${input.name}"]`
                    : `input[type="${input.type || 'text'}"]`;
            results.push({
                label: findLabel(input),
                type: input.type || 'text',
                value: input.value,
                unit: detectUnit(input),
                min: input.min || undefined,
                max: input.max || undefined,
                step: input.step || undefined,
                selector,
            });
        });
        // Find select dropdowns
        const selectEls = document.querySelectorAll('select');
        selectEls.forEach((el) => {
            const select = el;
            const selector = select.id
                ? `#${select.id}`
                : select.name
                    ? `select[name="${select.name}"]`
                    : 'select';
            results.push({
                label: findLabel(select),
                type: 'select',
                value: select.value,
                unit: detectUnit(select),
                selector,
            });
        });
        return results;
    });
    console.log(`[Browser] Found ${inputs.length} input fields`);
    return inputs;
}
//# sourceMappingURL=observeInputs.js.map