/**
 * Types for the Finance Audit Agent
 * Defines all data structures used across the audit pipeline
 */

/** Input field observed on the calculator page */
export interface ObservedInput {
  label: string;
  type: string;          // 'number', 'range', 'text', 'select', etc.
  value: string;
  unit?: string;         // '₹', '%', 'years', 'months', etc.
  min?: string;
  max?: string;
  step?: string;
  selector: string;      // CSS selector for interaction
}

/** Output field observed on the calculator page */
export interface ObservedOutput {
  label: string;
  value: string;
  unit?: string;
  selector: string;
}

/** A single mutation test: change an input, record outputs */
export interface MutationResult {
  inputChanged: string;
  originalValue: string;
  newValue: string;
  outputsBefore: ObservedOutput[];
  outputsAfter: ObservedOutput[];
  trend: string;         // 'increased', 'decreased', 'unchanged', 'error'
}

/** Full page observation before any mutation */
export interface PageObservation {
  url: string;
  title: string;
  inputs: ObservedInput[];
  outputs: ObservedOutput[];
  screenshotBase64?: string;
  pageText: string;      // Visible text content for concept inference
}

/** An issue found during audit */
export interface AuditIssue {
  severity: 'High' | 'Medium' | 'Low';
  description: string;
  impact: string;
}

/** Complete audit result returned by the agent */
export interface AuditResult {
  calculatorType: string;
  confidence: number;
  conceptualCorrectness: boolean;
  issues: AuditIssue[];
  suggestions: string[];
  limitations: string[];
  observedInputs: ObservedInput[];
  observedOutputs: ObservedOutput[];
  mutationResults: MutationResult[];
  inferredFormula?: string;
  assumptions: string[];
}

/** Input to the audit tool */
export interface AuditInput {
  url: string;
  calculator_hint?: string;
}
