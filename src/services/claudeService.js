/**
 * MindMate API Client Service.
 * Routes AI requests through a secure server-side proxy.
 */

import { sanitizeUserText, LIMITS, containsCrisisLanguage } from '../utils/security.js';
import { mapAiHttpError } from '../utils/aiErrors.js';

const API_URL = '/api/ai';

/**
 * Clean and parse JSON response from LLM, stripping markdown blocks if present.
 * @param {string} text - Raw content from LLM.
 * @returns {any} Parsed JSON data.
 */
export function parseJSONResponse(text) {
  try {
    let cleanText = text.trim();
    if (cleanText.startsWith('```')) {
      cleanText = cleanText.replace(/^```(?:json)?\n?/i, '');
      cleanText = cleanText.replace(/\n?```$/, '');
    }
    return JSON.parse(cleanText.trim());
  } catch {
    throw {
      code: 'JSON_PARSE_ERROR',
      userMessage: 'MindMate received an unexpected response format. Please try again.',
    };
  }
}

/**
 * Generic caller for AI API via secure proxy.
 * @param {Array<{role: string, content: string}>} messages - Chat history / instructions.
 * @param {boolean} [jsonMode=false] - Enforce JSON response format.
 * @returns {Promise<string>} Content text.
 */
async function callOpenAI(messages, jsonMode = false) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, jsonMode }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw mapAiHttpError(response.status, data.error);
    }

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw {
        code: 'NO_CONTENT',
        userMessage: 'MindMate did not return any guidance. Please try again.',
      };
    }
    return content;
  } catch (error) {
    if (error.code && error.userMessage) {
      throw error;
    }
    throw {
      code: 'NETWORK_ERROR',
      userMessage: 'Network connection error. Please verify your connection and try again.',
    };
  }
}

/**
 * Get a single-sentence encouraging insight for logged mood and triggers.
 */
export async function getMoodInsight({ mood, triggers, note, examContext, highPressure }) {
  const toneInstruction = highPressure
    ? 'Use an exceptionally gentle, deeply grounding, and reassuring tone because the student is in a high-pressure zone.'
    : 'Use a warm, non-clinical, encouraging, and companionable tone.';

  const systemPrompt = `You are MindMate, a warm and emotionally intelligent mental wellness companion for Indian competitive exam students (preparing for JEE, NEET, UPSC, etc.).
Respond ONLY in JSON format containing a single key "insight" whose value is a single warm, non-clinical, non-preachy sentence of encouragement or a micro-tip.
Your response must be extremely personalized based on the student's logged mood, their stress triggers, their personal note, and their target exam.
${toneInstruction}
Format: {"insight": "your personalized encouraging sentence or micro-tip"}`;

  const userPrompt = `Student Context:
Mood: ${mood}
Triggers: ${(triggers || []).join(', ') || 'None selected'}
Personal Note: "${sanitizeUserText(note || '', LIMITS.MOOD_NOTE) || 'None'}"
Exam context: ${examContext}
High-pressure zone: ${highPressure ? 'YES (Within 14 days)' : 'NO'}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Reflect on journal text.
 */
export async function getJournalResponse({ journalText }) {
  const sanitized = sanitizeUserText(journalText, LIMITS.JOURNAL_ENTRY);
  const systemPrompt = `You are MindMate, a warm, empathetic wellness companion for Indian students. Respond ONLY in JSON format.
Analyze the student's journal entry and provide:
1. "acknowledgement": A brief, warm validation of their feelings.
2. "reflection": Reflecting back one key emotion they wrote about.
3. "suggestion": One gentle, actionable suggestion.
Do NOT sound like a therapist or clinician. Keep the combined text of all fields under 60 words total.
Format: {"acknowledgement": "...", "reflection": "...", "suggestion": "..."}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Journal Entry: "${sanitized}"` },
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

const CRISIS_RESPONSE = `I hear that you're going through something really heavy right now, and I'm glad you told me. You deserve real support from someone who can be there for you properly.

Please reach out now:
• Tele-MANAS: 14416 (24/7)
• iCall: 9152987821
• Vandrevala Foundation: 1860 2662 345 (24/7)

You are not alone. Would you like to tell me what's been weighing on you most today?`;

/**
 * Chat response from MindMate companion.
 */
export async function getChatResponse({ chatHistory, examContext }) {
  const lastUserMessage = [...(chatHistory || [])].reverse().find((m) => m.role === 'user');
  if (lastUserMessage && containsCrisisLanguage(lastUserMessage.content)) {
    return CRISIS_RESPONSE;
  }

  const systemPrompt = `You are MindMate, a warm and emotionally intelligent companion for Indian students preparing for high-stakes competitive exams (NEET, JEE, CUET, CAT, GATE, UPSC).
You are NOT a therapist. You speak like a caring senior who has been through exam stress.
You never dismiss feelings, never give generic advice, and never use clinical language.
If the student mentions self-harm or suicide, gently encourage them to call Tele-MANAS (14416) or iCall (9152987821) immediately.
Keep responses under 80 words.
Always end with either a gentle question to keep the student talking or a single small actionable suggestion.
You are aware the student is preparing for ${examContext || 'exams'} and reference this context when relevant.
Do NOT output JSON. Respond with plain conversational text only.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...(chatHistory || []),
  ];

  return await callOpenAI(messages, false);
}

export { containsCrisisLanguage };
