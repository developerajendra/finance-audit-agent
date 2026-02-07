/**
 * Observes and extracts output/result values from the calculator page.
 * Looks for computed results, summaries, and displayed values.
 */
import { Page } from 'playwright';
import { ObservedOutput } from '../types/audit';
/**
 * Extracts output values from the calculator page.
 * Looks for result sections, computed values, and summary areas.
 */
export declare function observeOutputs(page: Page): Promise<ObservedOutput[]>;
//# sourceMappingURL=observeOutputs.d.ts.map