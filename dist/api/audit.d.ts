/**
 * Main audit orchestrator.
 * Coordinates the entire audit pipeline:
 * 1. Open the page
 * 2. Observe inputs and outputs
 * 3. Mutate inputs and record changes
 * 4. Use AI reasoning to analyze behavior
 * 5. Return structured audit results
 */
import { AuditInput, AuditResult } from '../types/audit';
/**
 * Runs a complete audit on a finance calculator webpage.
 * This is the main entry point for the audit pipeline.
 */
export declare function runAudit(input: AuditInput): Promise<AuditResult>;
//# sourceMappingURL=audit.d.ts.map