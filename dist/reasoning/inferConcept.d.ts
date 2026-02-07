/**
 * Infers the financial concept/calculator type from observed page data.
 * Uses Gemini to reason about what kind of calculator this is (EMI, SIP, CAGR, etc.)
 */
import { ObservedInput, ObservedOutput } from '../types/audit';
/**
 * Infers the financial concept from page observations.
 * Returns the calculator type and confidence score.
 */
export declare function inferConcept(pageTitle: string, pageText: string, inputs: ObservedInput[], outputs: ObservedOutput[], calculatorHint?: string): Promise<{
    calculatorType: string;
    confidence: number;
    reasoning: string;
}>;
//# sourceMappingURL=inferConcept.d.ts.map