/**
 * Detects logical, conceptual, and behavioral issues in the calculator.
 * Uses AI reasoning to identify problems that a human auditor would catch.
 */
import { ObservedInput, ObservedOutput, MutationResult, AuditIssue } from '../types/audit';
/**
 * Detects issues in the calculator based on observed behavior.
 * Checks for:
 * - Monotonic trend violations (e.g., higher rate should mean higher EMI)
 * - Edge case failures (rate=0, tenure=0)
 * - Missing or inconsistent outputs
 * - Conceptual errors (wrong compounding, missing fees, etc.)
 */
export declare function detectIssues(calculatorType: string, inputs: ObservedInput[], outputs: ObservedOutput[], mutationResults: MutationResult[], inferredFormula: string): Promise<{
    issues: AuditIssue[];
    conceptualCorrectness: boolean;
}>;
//# sourceMappingURL=detectIssues.d.ts.map