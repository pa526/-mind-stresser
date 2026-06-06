/**
 * MindMate API Client Service.
 * Interacts with OpenAI's Chat Completions API using gpt-4o-mini
 * to support student wellness.
 */

const API_URL = 'https://api.openai.com/v1/chat/completions';

/**
 * Builds standard API headers including authorization.
 * @returns {Record<string, string>} Headers object.
 */
function buildHeaders() {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    throw {
      code: 'MISSING_API_KEY',
      userMessage: 'API configuration is incomplete. VITE_OPENAI_API_KEY is not defined in the environment.',
    };
  }
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`,
  };
}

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
  } catch (error) {
    console.error('JSON Parse error on content:', text, error);
    throw {
      code: 'JSON_PARSE_ERROR',
      userMessage: 'MindMate received an unexpected response format from the server. Please try again.',
    };
  }
}

/**
 * Generic caller for OpenAI API
 * @param {Array<{role: string, content: string}>} messages - Chat history / instructions.
 * @param {boolean} [jsonMode=false] - Enforce JSON response format.
 * @returns {Promise<string>} Content text.
 */
async function callOpenAI(messages, jsonMode = false) {
  try {
    const headers = buildHeaders();
    const body = {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 1000,
    };
    if (jsonMode) {
      body.response_format = { type: 'json_object' };
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      const message = errJson.error?.message || `HTTP error ${response.status}`;
      throw {
        code: 'API_ERROR',
        userMessage: `MindMate server responded: ${message}`,
      };
    }

    const data = await response.json();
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
    console.error('Fetch error:', error);
    throw {
      code: 'NETWORK_ERROR',
      userMessage: 'Network connection error. Please verify your connection and API key.',
    };
  }
}

/**
 * Get a single-sentence encouraging insight for logged mood and triggers.
 * @param {Object} params
 * @param {string} params.mood - Selected mood (Calm, Anxious, Overwhelmed, Sad, Focused).
 * @param {string[]} params.triggers - Selected stress triggers.
 * @param {string} params.note - Optional quick note.
 * @param {string} params.examContext - Selected exam and countdown days info.
 * @param {boolean} params.highPressure - True if exam date is within 14 days.
 * @returns {Promise<{insight: string}>}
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
Triggers: ${triggers.join(', ') || 'None selected'}
Personal Note: "${note || 'None'}"
Exam context: ${examContext}
High-pressure zone: ${highPressure ? 'YES (Within 14 days)' : 'NO'}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Reflect on journal text.
 * @param {Object} params
 * @param {string} params.journalText - The text written by the student.
 * @returns {Promise<{acknowledgement: string, reflection: string, suggestion: string}>}
 */
export async function getJournalResponse({ journalText }) {
  const systemPrompt = `You are MindMate, a warm, empathetic wellness companion for Indian students. Respond ONLY in JSON format.
Analyze the student's journal entry and provide:
1. "acknowledgement": A brief, warm validation of their feelings.
2. "reflection": Reflecting back one key emotion they wrote about.
3. "suggestion": One gentle, actionable suggestion.
Do NOT sound like a therapist or clinician. Keep the combined text of all fields under 60 words total.
Format: {"acknowledgement": "...", "reflection": "...", "suggestion": "..."}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Journal Entry: "${journalText}"` }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Analyze past journal entries for emotions and trigger patterns.
 * @param {Object} params
 * @param {Array<{id: string, text: string, date: string}>} params.journalEntries - The last 7 entries.
 * @returns {Promise<{dominantEmotion: string, recurringTriggers: string[], patternInsight: string}>}
 */
export async function getTriggerAnalysis({ journalEntries }) {
  const systemPrompt = `You are MindMate, an analytical wellness companion for Indian students. Analyze the last 7 journal entries and identify emotional patterns and repeating triggers.
Respond ONLY in JSON format containing:
1. "dominantEmotion": A single string name of the dominant emotion (e.g. "Anxiety", "Calm", "Overwhelm", "Focus").
2. "recurringTriggers": An array of up to three recurring stress triggers identified (e.g. ["Study Load", "Sleep Deprivation"]).
3. "patternInsight": A single insightful, compassionate sentence explaining their current patterns and how they can manage them.
Format: {"dominantEmotion": "...", "recurringTriggers": ["...", "..."], "patternInsight": "..."}`;

  const entriesText = journalEntries.map((e, idx) => `Entry ${idx + 1} (${e.date}): "${e.text}"`).join('\n\n');
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Journal History:\n${entriesText || 'No journal entries logged yet.'}` }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Provide guidance on breathing exercises.
 * @param {Object} params
 * @param {string} params.technique - The name of the technique (Box Breathing, 4-7-8 Breathing, Deep Calm).
 * @returns {Promise<{tip: string}>}
 */
export async function getBreathingGuidance({ technique }) {
  const systemPrompt = `You are MindMate. Respond ONLY in JSON format. Provide a single, short, soothing tip or encouragement specific to the selected breathing technique. Keep it under 20 words.
Format: {"tip": "..."}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Technique selected: ${technique}` }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Generate weekly emotional and trigger insights.
 * @param {Object} params
 * @param {Array<{date: string, mood: string, triggers: string[]}>} params.moodEntries - Last 7 mood entries.
 * @returns {Promise<{weekSummary: string, strongestDay: string, hardestTrigger: string, weeklyTip: string}>}
 */
export async function getWeeklyInsight({ moodEntries }) {
  const systemPrompt = `You are MindMate, a student wellness assistant. Analyze the student's mood logs from the past week.
Respond ONLY in JSON format with fields:
1. "weekSummary": A single encouraging sentence summarizing their week.
2. "strongestDay": The day of the week they felt the most positive/focused (e.g., "Monday"). If tied or unclear, select one.
3. "hardestTrigger": The most frequent trigger logged this week (e.g., "Study Load", "Sleep Deprivation", "None").
4. "weeklyTip": A single personalized actionable suggestion for the coming week.
Format: {"weekSummary": "...", "strongestDay": "...", "hardestTrigger": "...", "weeklyTip": "..."}`;

  const logsText = moodEntries.map(e => `Date: ${e.date}, Mood: ${e.mood}, Triggers: ${e.triggers?.join(',') || 'none'}`).join('\n');
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Mood Logs:\n${logsText || 'No mood entries logged this week.'}` }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}

/**
 * Chat response from MindMate companion.
 * @param {Object} params
 * @param {Array<{role: string, content: string}>} params.chatHistory - Conversation history.
 * @param {string} params.examContext - Target exam & date countdown.
 * @returns {Promise<string>} Plain text response.
 */
export async function getChatResponse({ chatHistory, examContext }) {
  const systemPrompt = `You are MindMate, a warm and emotionally intelligent companion for Indian students preparing for high-stakes competitive exams (NEET, JEE, CUET, CAT, GATE, UPSC).
You are NOT a therapist. You speak like a caring senior who has been through exam stress.
You never dismiss feelings, never give generic advice, and never use clinical language.
Keep responses under 80 words.
Always end with either a gentle question to keep the student talking or a single small actionable suggestion.
You are aware the student is preparing for ${examContext || 'exams'} and reference this context when relevant.
Do NOT output JSON. Respond with plain conversational text only.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...chatHistory
  ];

  return await callOpenAI(messages, false);
}

/**
 * Generate 3 conversation starters based on the student's most recent mood log.
 * @param {Object} params
 * @param {Object|null} params.latestLog - The most recent mood log entry.
 * @returns {Promise<{starters: string[]}>}
 */
export async function getChatStarters({ latestLog }) {
  const systemPrompt = `You are MindMate. Respond ONLY in JSON format.
Generate an array of exactly three relevant, natural, first-person conversation starters for a student to tap in their chat room.
Base these starters on their most recent mood and triggers.
For example, if they logged Anxious due to Study Load, starter could be "I'm feeling overwhelmed by my study schedule today".
Format: {"starters": ["string1", "string2", "string3"]}`;

  const logText = latestLog 
    ? `Latest Mood: ${latestLog.mood}, Triggers: ${latestLog.triggers?.join(', ') || 'None'}, Note: "${latestLog.note || ''}"`
    : 'No mood entries logged yet.';

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Student's current status: ${logText}` }
  ];

  const content = await callOpenAI(messages, true);
  return parseJSONResponse(content);
}
