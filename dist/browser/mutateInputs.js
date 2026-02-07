"use strict";
/**
 * Mutates input fields on the calculator page and observes output changes.
 * This is the core behavioral testing mechanism - it tests how outputs
 * respond to input changes to validate calculation logic.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.mutateInputs = mutateInputs;
const observeOutputs_1 = require("./observeOutputs");
/**
 * Sets a value on an input element, handling different input types.
 */
async function setInputValue(page, input, newValue) {
    try {
        if (input.type === 'range') {
            // For range sliders, set value directly via JavaScript
            await page.evaluate(({ selector, value }) => {
                const el = document.querySelector(selector);
                if (el) {
                    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
                    nativeInputValueSetter?.call(el, value);
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }, { selector: input.selector, value: newValue });
        }
        else if (input.type === 'select') {
            await page.selectOption(input.selector, newValue);
        }
        else {
            // For text/number inputs: clear and type
            await page.click(input.selector);
            await page.fill(input.selector, newValue);
            // Trigger events to ensure calculator recomputes
            await page.dispatchEvent(input.selector, 'input');
            await page.dispatchEvent(input.selector, 'change');
        }
        // Wait for calculator to recompute
        await page.waitForTimeout(1500);
    }
    catch (err) {
        console.warn(`[Browser] Failed to set value "${newValue}" on ${input.label}: ${err}`);
    }
}
/**
 * Compares output values to determine the trend after a mutation.
 */
function determineTrend(before, after) {
    if (before.length === 0 || after.length === 0)
        return 'unknown';
    // Extract numeric values from the first output for comparison
    const extractNumber = (text) => {
        const match = text.replace(/[₹,\s]/g, '').match(/([\d.]+)/);
        return match ? parseFloat(match[1]) : null;
    };
    const beforeVal = extractNumber(before[0].value);
    const afterVal = extractNumber(after[0].value);
    if (beforeVal === null || afterVal === null)
        return 'unknown';
    if (afterVal > beforeVal)
        return 'increased';
    if (afterVal < beforeVal)
        return 'decreased';
    return 'unchanged';
}
/**
 * Performs a series of mutations on inputs and records how outputs change.
 * Tests edge cases and monotonic behavior.
 */
async function mutateInputs(page, inputs, originalOutputs) {
    console.log('[Browser] Starting input mutation tests...');
    const results = [];
    // Filter to numeric inputs only (can be mutated meaningfully)
    const numericInputs = inputs.filter(i => ['number', 'range', 'text'].includes(i.type) && /\d/.test(i.value));
    for (const input of numericInputs.slice(0, 4)) { // Limit to 4 inputs to avoid timeout
        const originalValue = input.value;
        const numericValue = parseFloat(originalValue.replace(/[^0-9.]/g, ''));
        if (isNaN(numericValue))
            continue;
        // Define mutations based on context
        const mutations = [];
        // Detect if this is likely a rate field
        const isRate = input.label.toLowerCase().includes('rate') ||
            input.label.toLowerCase().includes('interest') ||
            input.unit === '%';
        // Detect if this is likely a tenure field
        const isTenure = input.label.toLowerCase().includes('tenure') ||
            input.label.toLowerCase().includes('year') ||
            input.label.toLowerCase().includes('month') ||
            input.label.toLowerCase().includes('period');
        if (isRate) {
            // Test rate mutations
            mutations.push({ label: 'Increase rate', value: String(numericValue + 2) });
            mutations.push({ label: 'Rate = 0', value: '0' });
        }
        else if (isTenure) {
            // Test tenure mutations
            mutations.push({ label: 'Increase tenure', value: String(numericValue + 5) });
            mutations.push({ label: 'Tenure = 0', value: '0' });
        }
        else {
            // Generic increase by 50%
            mutations.push({ label: 'Increase by 50%', value: String(Math.round(numericValue * 1.5)) });
            // Set to 0
            mutations.push({ label: 'Set to 0', value: '0' });
        }
        for (const mutation of mutations) {
            try {
                // Capture outputs before (from last known state)
                const outputsBefore = await (0, observeOutputs_1.observeOutputs)(page);
                // Apply mutation
                await setInputValue(page, input, mutation.value);
                // Capture outputs after
                const outputsAfter = await (0, observeOutputs_1.observeOutputs)(page);
                const trend = determineTrend(outputsBefore, outputsAfter);
                results.push({
                    inputChanged: `${input.label} (${mutation.label})`,
                    originalValue: originalValue,
                    newValue: mutation.value,
                    outputsBefore,
                    outputsAfter,
                    trend,
                });
                console.log(`[Browser] Mutation: ${input.label} ${originalValue} → ${mutation.value} → trend: ${trend}`);
                // Restore original value
                await setInputValue(page, input, originalValue);
            }
            catch (err) {
                console.warn(`[Browser] Mutation failed for ${input.label}: ${err}`);
                results.push({
                    inputChanged: `${input.label} (${mutation.label})`,
                    originalValue,
                    newValue: mutation.value,
                    outputsBefore: originalOutputs,
                    outputsAfter: [],
                    trend: 'error',
                });
            }
        }
    }
    console.log(`[Browser] Completed ${results.length} mutation tests`);
    return results;
}
//# sourceMappingURL=mutateInputs.js.map