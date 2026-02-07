"use strict";
/**
 * Suggests improvements for the calculator based on the audit findings.
 * Provides actionable recommendations for UX, accuracy, and transparency.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.suggestImprovements = suggestImprovements;
const generative_ai_1 = require("@google/generative-ai");
const GEMINI_API_KEY = process.env.AI_CHAT_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
/**
 * Generates improvement suggestions based on audit findings.
 */
async function suggestImprovements(calculatorType, inputs, outputs, issues, inferredFormula) {
    console.log('[Reasoning] Generating improvement suggestions...');
    const genAI = new generative_ai_1.GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: `You are a financial calculation auditor providing constructive improvement suggestions.
Focus on practical, actionable recommendations that would improve accuracy, transparency, and user trust.
If something cannot be inferred, explicitly say so.`,
    });
    const prompt = `Based on the audit of a ${calculatorType} calculator, provide improvement suggestions.

INFERRED FORMULA: ${inferredFormula}

OBSERVED INPUTS:
${inputs.map(i => `- ${i.label}: ${i.value} (${i.unit || 'no unit'})`).join('\n')}

OBSERVED OUTPUTS:
${outputs.map(o => `- ${o.label}: ${o.value} (${o.unit || 'no unit'})`).join('\n')}

ISSUES FOUND:
${issues.length > 0
        ? issues.map(i => `- [${i.severity}] ${i.description} (Impact: ${i.impact})`).join('\n')
        : 'No significant issues found.'}

Generate:
1. SUGGESTIONS: Practical improvements (5-8 items covering UX, accuracy, transparency, and trust)
2. LIMITATIONS: What this audit could NOT verify (3-5 items about the audit's own limitations)

Consider suggesting:
- Adding formula tooltips or explanations
- Showing total interest payable
- Clarifying compounding frequency
- Adding amortization schedule
- Displaying assumptions explicitly
- Input validation improvements
- Accessibility improvements

Respond in this exact JSON format:
{
  "suggestions": [
    "Explicitly mention the compounding frequency used",
    "Add a tooltip showing the formula used",
    "Show total interest payable alongside EMI"
  ],
  "limitations": [
    "Exact bank rounding rules could not be inferred",
    "Processing fees and other charges not evaluated"
  ]
}`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log(`[Reasoning] Generated ${parsed.suggestions?.length || 0} suggestions`);
            return {
                suggestions: parsed.suggestions || [],
                limitations: parsed.limitations || [],
            };
        }
    }
    catch (err) {
        console.error('[Reasoning] Failed to generate suggestions:', err);
    }
    return {
        suggestions: ['Unable to generate specific suggestions due to analysis error'],
        limitations: ['The audit could not fully analyze this calculator'],
    };
}
//# sourceMappingURL=suggestImprovements.js.map