"use strict";
/**
 * Infers the financial concept/calculator type from observed page data.
 * Uses Gemini to reason about what kind of calculator this is (EMI, SIP, CAGR, etc.)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.inferConcept = inferConcept;
const generative_ai_1 = require("@google/generative-ai");
const GEMINI_API_KEY = process.env.AI_CHAT_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
/**
 * Infers the financial concept from page observations.
 * Returns the calculator type and confidence score.
 */
async function inferConcept(pageTitle, pageText, inputs, outputs, calculatorHint) {
    console.log('[Reasoning] Inferring financial concept...');
    const genAI = new generative_ai_1.GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: GEMINI_MODEL,
        systemInstruction: `You are a financial calculation auditor.
Do not assume correctness. Base your reasoning only on observed behavior and standard finance principles.
If something cannot be inferred, explicitly say so.`,
    });
    const prompt = `Analyze the following webpage data and determine what type of financial calculator this is.

PAGE TITLE: ${pageTitle}
${calculatorHint ? `HINT: The user suggests this might be a "${calculatorHint}" calculator.` : ''}

OBSERVED INPUT FIELDS:
${inputs.map(i => `- ${i.label}: value="${i.value}" type="${i.type}" unit="${i.unit || 'none'}"`).join('\n')}

OBSERVED OUTPUT FIELDS:
${outputs.map(o => `- ${o.label}: value="${o.value}" unit="${o.unit || 'none'}"`).join('\n')}

PAGE TEXT (excerpt):
${pageText.substring(0, 2000)}

Based on the inputs, outputs, and page content, determine:
1. What type of financial calculator is this? (e.g., EMI, SIP, CAGR, Compound Interest, Simple Interest, FD, RD, PPF, Loan, Mortgage, Tax, etc.)
2. How confident are you? (0.0 to 1.0)
3. Brief reasoning for your conclusion.

Respond in this exact JSON format:
{
  "calculatorType": "EMI",
  "confidence": 0.92,
  "reasoning": "The page has inputs for loan amount, interest rate, and tenure, with output showing monthly EMI payment. This matches the standard EMI calculator pattern."
}`;
    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        // Extract JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log(`[Reasoning] Inferred concept: ${parsed.calculatorType} (confidence: ${parsed.confidence})`);
            return parsed;
        }
    }
    catch (err) {
        console.error('[Reasoning] Failed to infer concept:', err);
    }
    // Fallback: use the hint or default
    return {
        calculatorType: calculatorHint?.toUpperCase() || 'Unknown',
        confidence: calculatorHint ? 0.5 : 0.1,
        reasoning: 'Could not infer calculator type from page data. Using hint or default.',
    };
}
//# sourceMappingURL=inferConcept.js.map