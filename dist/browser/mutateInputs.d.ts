/**
 * Mutates input fields on the calculator page and observes output changes.
 * This is the core behavioral testing mechanism - it tests how outputs
 * respond to input changes to validate calculation logic.
 */
import { Page } from 'playwright';
import { ObservedInput, ObservedOutput, MutationResult } from '../types/audit';
/**
 * Performs a series of mutations on inputs and records how outputs change.
 * Tests edge cases and monotonic behavior.
 */
export declare function mutateInputs(page: Page, inputs: ObservedInput[], originalOutputs: ObservedOutput[]): Promise<MutationResult[]>;
//# sourceMappingURL=mutateInputs.d.ts.map