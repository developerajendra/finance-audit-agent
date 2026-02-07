/**
 * Suggests improvements for the calculator based on the audit findings.
 * Provides actionable recommendations for UX, accuracy, and transparency.
 */
import { ObservedInput, ObservedOutput, AuditIssue } from '../types/audit';
/**
 * Generates improvement suggestions based on audit findings.
 */
export declare function suggestImprovements(calculatorType: string, inputs: ObservedInput[], outputs: ObservedOutput[], issues: AuditIssue[], inferredFormula: string): Promise<{
    suggestions: string[];
    limitations: string[];
}>;
//# sourceMappingURL=suggestImprovements.d.ts.map