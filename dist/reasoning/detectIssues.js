"use strict";
/**
 * Detects logical, conceptual, and behavioral issues in the calculator.
 * Uses AI reasoning to identify problems that a human auditor would catch.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectIssues = detectIssues;
const generative_ai_1 = require("@google/generative-ai");
const GEMINI_API_KEY = process.env.AI_CHAT_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
/**
 * Detects issues in the calculator based on observed behavior.
 * Checks for:
 * - Monotonic trend violations (e.g., higher rate should mean higher EMI)
 * - Edge case failures (rate=0, tenure=0)
 * - Missing or inconsistent outputs
 * - Conceptual errors (wrong compounding, missing fees, etc.)
 */
async function detectIssues(calculatorType, inputs, outputs, mutationResults, inferredFormula) {
    console.log('[Reasoning] Detecting issues...');
    const genAI = new generative_ai_1.GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: `You are a financial calculation auditor.
Do not assume correctness. Base your reasoning only on observed behavior and standard finance principles.
If something cannot be inferred, explicitly say so.
Be thorough but fair - only flag genuine concerns, not trivial style issues.`,
    });
    // Format mutation results
    const mutationSummary = mutationResults.map(m => {
        const beforeValues = m.outputsBefore.map(o => `${o.label}: ${o.value}`).join(', ');
        const afterValues = m.outputsAfter.map(o => `${o.label}: ${o.value}`).join(', ');
        return `- ${m.inputChanged}: ${m.originalValue} → ${m.newValue} | Trend: ${m.trend}
    Before: ${beforeValues || 'N/A'}
    After: ${afterValues || 'N/A'}`;
    }).join('\n');
    const prompt = `You are auditing a ${calculatorType} calculator. Analyze the observed behavior and detect any issues.

INFERRED FORMULA: ${inferredFormula}

OBSERVED INPUTS:
${inputs.map(i => `- ${i.label}: ${i.value} (${i.unit || 'no unit'}, type: ${i.type})`).join('\n')}

OBSERVED OUTPUTS:
${outputs.map(o => `- ${o.label}: ${o.value} (${o.unit || 'no unit'})`).join('\n')}

MUTATION TEST RESULTS:
${mutationSummary || 'No mutation data available'}

AUDIT CHECKLIST:
1. MONOTONIC BEHAVIOR: Does increasing rate increase the output as expected? Does increasing tenure behave correctly?
2. EDGE CASES: What happens when inputs are set to 0? Does the calculator handle them gracefully?
3. COMPOUNDING: Is the compounding frequency correct for this type of calculator?
4. ROUNDING: Are output values rounded appropriately?
5. MISSING INFORMATION: Are there important assumptions not disclosed to the user?
6. UX ISSUES: Missing labels, unclear units, confusing presentation?
7. MATHEMATICAL CORRECTNESS: Do the numbers make sense for the given inputs?

For each issue found, classify its severity:
- High: Incorrect calculation or misleading result
- Medium: Missing important information or edge case failure
- Low: UX improvement or minor discrepancy

Respond in this exact JSON format:
{
  "conceptualCorrectness": true,
  "issues": [
    {
      "severity": "High",
      "description": "Interest appears to be compounded yearly while EMI implies monthly compounding",
      "impact": "Underestimates EMI by ~4-6%"
    }
  ]
}

If no issues are found, return an empty issues array and set conceptualCorrectness to true.`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log(`[Reasoning] Found ${parsed.issues?.length || 0} issues`);
            return {
                issues: parsed.issues || [],
                conceptualCorrectness: parsed.conceptualCorrectness ?? true,
            };
        }
    }
    catch (err) {
        console.error('[Reasoning] Failed to detect issues:', err);
    }
    return {
        issues: [],
        conceptualCorrectness: true,
    };
}
//# sourceMappingURL=detectIssues.js.map