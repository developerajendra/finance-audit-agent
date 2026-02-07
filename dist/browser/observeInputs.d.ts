/**
 * Observes and extracts all input fields from the calculator page.
 * Identifies labels, types, values, units, and ranges.
 */
import { Page } from 'playwright';
import { ObservedInput } from '../types/audit';
/**
 * Extracts all input fields from the page that are relevant to a finance calculator.
 * Looks for number inputs, range sliders, text inputs, and select dropdowns.
 */
export declare function observeInputs(page: Page): Promise<ObservedInput[]>;
//# sourceMappingURL=observeInputs.d.ts.map