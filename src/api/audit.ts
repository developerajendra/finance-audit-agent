/**
 * Main audit orchestrator.
 * Coordinates the entire audit pipeline:
 * 1. Open the page
 * 2. Observe inputs and outputs
 * 3. Mutate inputs and record changes
 * 4. Use AI reasoning to analyze behavior
 * 5. Return structured audit results
 */

import { openPage } from '../browser/openPage';
import { observeInputs } from '../browser/observeInputs';
import { observeOutputs } from '../browser/observeOutputs';
import { mutateInputs } from '../browser/mutateInputs';
import { inferConcept } from '../reasoning/inferConcept';
import { inferFormula } from '../reasoning/inferFormula';
import { detectIssues } from '../reasoning/detectIssues';
import { suggestImprovements } from '../reasoning/suggestImprovements';
import { AuditInput, AuditResult } from '../types/audit';

/**
 * Runs a complete audit on a finance calculator webpage.
 * This is the main entry point for the audit pipeline.
 */
export async function runAudit(input: AuditInput): Promise<AuditResult> {
  const { url, calculator_hint } = input;

  console.log(`\n${'='.repeat(60)}`);
  console.log(`FINANCE AUDIT AGENT - Starting audit`);
  console.log(`URL: ${url}`);
  console.log(`Hint: ${calculator_hint || 'none'}`);
  console.log(`${'='.repeat(60)}\n`);

  const startTime = Date.now();

  // Step 1: Open the page in headless browser
  console.log('[Audit] Step 1/6: Opening page...');
  const { browser, page } = await openPage(url);

  try {
    // Get page metadata
    const pageTitle = await page.title();
    const pageText = await page.evaluate(() => {
      return document.body.innerText.substring(0, 5000);
    });

    // Step 2: Observe input fields
    console.log('[Audit] Step 2/6: Observing inputs...');
    const inputs = await observeInputs(page);

    // Step 3: Observe output values
    console.log('[Audit] Step 3/6: Observing outputs...');
    const outputs = await observeOutputs(page);

    // Step 4: Mutate inputs and observe changes
    console.log('[Audit] Step 4/6: Running mutation tests...');
    const mutationResults = await mutateInputs(page, inputs, outputs);

    // Step 5: AI Reasoning - run inference steps
    console.log('[Audit] Step 5/6: AI reasoning...');

    // 5a: Infer the financial concept
    const concept = await inferConcept(pageTitle, pageText, inputs, outputs, calculator_hint);

    // 5b: Infer the formula from behavioral data
    const formulaResult = await inferFormula(concept.calculatorType, inputs, outputs, mutationResults);

    // 5c: Detect issues
    const issuesResult = await detectIssues(
      concept.calculatorType,
      inputs,
      outputs,
      mutationResults,
      formulaResult.formula
    );

    // 5d: Suggest improvements
    console.log('[Audit] Step 6/6: Generating suggestions...');
    const improvementsResult = await suggestImprovements(
      concept.calculatorType,
      inputs,
      outputs,
      issuesResult.issues,
      formulaResult.formula
    );

    const duration = Date.now() - startTime;
    console.log(`\n[Audit] Audit completed in ${(duration / 1000).toFixed(1)}s`);

    // Assemble the final result
    const result: AuditResult = {
      calculatorType: concept.calculatorType,
      confidence: concept.confidence,
      conceptualCorrectness: issuesResult.conceptualCorrectness,
      issues: issuesResult.issues,
      suggestions: improvementsResult.suggestions,
      limitations: improvementsResult.limitations,
      observedInputs: inputs,
      observedOutputs: outputs,
      mutationResults,
      inferredFormula: formulaResult.formula,
      assumptions: formulaResult.assumptions,
    };

    return result;
  } finally {
    // Always close the browser
    await browser.close();
    console.log('[Browser] Browser closed');
  }
}
