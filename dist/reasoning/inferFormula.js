"use strict";
/**
 * Infers the likely formula being used by the calculator.
 * Uses observed input-output relationships and behavioral deltas
 * to reconstruct the calculation logic.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.inferFormula = inferFormula;
const generative_ai_1 = require("@google/generative-ai");
const GEMINI_API_KEY = process.env.AI_CHAT_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
/**
 * Infers the mathematical formula based on input-output behavior.
 */
async function inferFormula(calculatorType, inputs, outputs, mutationResults) {
    console.log('[Reasoning] Inferring formula from behavioral data...');
    const genAI = new generative_ai_1.GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: `You are a financial calculation auditor.
Do not assume correctness. Base your reasoning only on observed behavior and standard finance principles.
If something cannot be inferred, explicitly say so.`,
    });
    // Format mutation results for the prompt
    const mutationSummary = mutationResults.map(m => {
        const beforeValues = m.outputsBefore.map(o => `${o.label}: ${o.value}`).join(', ');
        const afterValues = m.outputsAfter.map(o => `${o.label}: ${o.value}`).join(', ');
        return `- ${m.inputChanged}: ${m.originalValue} → ${m.newValue}
    Before: ${beforeValues || 'N/A'}
    After: ${afterValues || 'N/A'}
    Trend: ${m.trend}`;
    }).join('\n');
    const prompt = `You are analyzing a ${calculatorType} calculator. Based on the observed behavior, infer the likely mathematical formula being used.

OBSERVED INPUTS (default state):
${inputs.map(i => `- ${i.label}: ${i.value} (${i.unit || 'no unit'})`).join('\n')}

OBSERVED OUTPUTS (default state):
${outputs.map(o => `- ${o.label}: ${o.value} (${o.unit || 'no unit'})`).join('\n')}

BEHAVIORAL OBSERVATIONS (input mutations and their effects):
${mutationSummary || 'No mutation data available'}

STANDARD FINANCE FORMULAS FOR REFERENCE:
- EMI: EMI = P × r × (1 + r)^n / ((1 + r)^n - 1), where P = principal, r = monthly rate, n = months
- SIP: M = P × [(1 + r)^n - 1] / r × (1 + r), where P = monthly investment, r = monthly rate, n = months
- CAGR: CAGR = (FV/PV)^(1/n) - 1
- Compound Interest: A = P(1 + r/n)^(nt)
- Simple Interest: SI = P × R × T / 100

Based on the behavioral patterns:
1. What formula is most likely being used?
2. What assumptions must be made?
3. Does the observed behavior match the standard formula for this calculator type?

Respond in this exact JSON format:
{
  "formula": "EMI = P × r × (1 + r)^n / ((1 + r)^n - 1) with monthly compounding",
  "assumptions": [
    "Interest is compounded monthly",
    "Equal monthly installments throughout tenure",
    "No processing fees included"
  ]
}`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log(`[Reasoning] Inferred formula: ${parsed.formula}`);
            return parsed;
        }
    }
    catch (err) {
        console.error('[Reasoning] Failed to infer formula:', err);
    }
    return {
        formula: `Standard ${calculatorType} formula (could not be precisely inferred)`,
        assumptions: ['Exact formula could not be determined from observed behavior'],
    };
}
//# sourceMappingURL=inferFormula.js.map