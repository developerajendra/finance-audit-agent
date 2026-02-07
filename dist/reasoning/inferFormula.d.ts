/**
 * Infers the likely formula being used by the calculator.
 * Uses observed input-output relationships and behavioral deltas
 * to reconstruct the calculation logic.
 */
import { ObservedInput, ObservedOutput, MutationResult } from '../types/audit';
/**
 * Infers the mathematical formula based on input-output behavior.
 */
export declare function inferFormula(calculatorType: string, inputs: ObservedInput[], outputs: ObservedOutput[], mutationResults: MutationResult[]): Promise<{
    formula: string;
    assumptions: string[];
}>;
//# sourceMappingURL=inferFormula.d.ts.map