import { useState, useCallback } from 'react';
import { useWellness } from '../context/WellnessContext';
import { getChatResponse } from '../services/claudeService';

/**
 * Custom hook to interact with the AI Chat assistant.
 * 
 * @returns {{
 *   messages: import('../context/WellnessContext').ChatMessage[],
 *   loading: boolean,
 *   error: string | null,
 *   sendMessage: (content: string) => Promise<void>,
 *   clearChat: () => void
 * }}
 */
export function useAIChat() {
  const { state, updateChatHistory, clearChatHistory } = useWellness();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (content) => {
    if (!content.trim()) return;

    setError(null);
    const userMessage = {
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    // Construct the updated messages list that we'll send to the API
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

      // Call API
      const rawResponse = await getChatResponse({
        // Map messages to exact expected API structure (role + content)
        chatHistory: currentHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        examContext
      });

      const assistantMessage = {
        role: 'assistant',
        content: rawResponse,
        timestamp: Date.now(),
      };

      updateChatHistory((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Error sending message:', err);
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
