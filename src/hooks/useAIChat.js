import { useState, useCallback } from 'react';
import { useWellness } from '../context/WellnessContext';
import { getChatResponse } from '../services/claudeService';
import { sanitizeUserText, truncateChatHistory, LIMITS } from '../utils/security';

/**
 * Custom hook to interact with the AI Chat assistant.
 */
export function useAIChat() {
  const { state, updateChatHistory, clearChatHistory } = useWellness();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (content) => {
    const sanitized = sanitizeUserText(content, LIMITS.CHAT_MESSAGE);
    if (!sanitized) return;

    setError(null);
    const userMessage = {
      role: 'user',
      content: sanitized,
      timestamp: Date.now(),
    };

    let currentHistory = [];
    updateChatHistory((prev) => {
      currentHistory = [...prev, userMessage];
      return currentHistory;
    });

    setLoading(true);

    try {
      const examContext = state.studentInfo.targetExam
        ? `${state.studentInfo.targetExam} (exam date: ${state.studentInfo.examDate || 'not set'})`
        : 'upcoming competitive exams';

      const rawResponse = await getChatResponse({
        chatHistory: truncateChatHistory(
          currentHistory.map((msg) => ({
            role: msg.role,
            content: msg.content,
          }))
        ),
        examContext,
      });

      const assistantMessage = {
        role: 'assistant',
        content: rawResponse,
        timestamp: Date.now(),
      };

      updateChatHistory((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err.userMessage || 'MindMate is having trouble connecting. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [state.studentInfo, updateChatHistory]);

  return {
    messages: state.aiConversation,
    loading,
    error,
    sendMessage,
    clearChat: clearChatHistory,
  };
}
