import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Sparkles, MessageCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { useAIChat } from '../../hooks/useAIChat';
import { useAIRequest } from '../../hooks/useAIRequest';
import { getChatStarters } from '../../services/claudeService';

/**
 * AI Companion Chat interface for Indian competitive exam students.
 */
export function AICompanion() {
  const { state } = useWellness();
  const { moodHistory } = state;

  // Custom chat hook
  const { messages, loading, error, sendMessage, clearChat } = useAIChat();

  const [inputVal, setInputVal] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Load chat starters on mount
  const latestLog = moodHistory.length > 0 ? moodHistory[moodHistory.length - 1] : null;
  const startersRequest = useAIRequest(getChatStarters);

  useEffect(() => {
    startersRequest.execute({ latestLog });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on screen mount

  // Starters selection fallback
  const defaultStarters = [
    "I'm feeling burnt out",
    "I can't focus today",
    "I'm scared of failing my exam",
  ];
  const starters = startersRequest.data?.starters || defaultStarters;

  // Handle send message
  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputVal.trim() || loading) return;

    const textToSend = inputVal.trim();
    setInputVal('');
    await sendMessage(textToSend);
  };

  // Handle starter click
  const handleStarterClick = async (starter) => {
    if (loading) return;
    await sendMessage(starter);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-4 h-[calc(100vh-80px-64px)] md:h-[calc(100vh-64px)] flex flex-col justify-between text-slate-800 dark:text-slate-200">
      
      {/* Upper header controls */}
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3 flex-shrink-0 select-none">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-indigo/10 flex items-center justify-center text-brand-indigo">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white leading-tight">
              MindMate AI
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Personalized Coping & Mentorship Senior
            </p>
          </div>
        </div>

        {/* Clear chat button */}
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500 hover:text-rose-500 text-xs font-semibold text-slate-500 transition-colors cursor-pointer"
            title="Clear Chat Room History"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Messages viewport */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 min-h-0">
        
        {messages.length === 0 ? (
          /* Empty chat welcome state */
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto select-none animate-fade-up">
            <div className="w-16 h-16 rounded-3xl bg-brand-indigo/10 text-brand-indigo flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="font-heading font-extrabold text-lg text-slate-800 dark:text-white mb-2">
              Welcome to MindMate AI
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans mb-6">
              I'm your senior buddy, here to listen when exam preparation gets heavy, focus drops, or self-doubt takes over. Everything you share stays here.
            </p>
          </div>
        ) : (
          /* Conversation messages */
          messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={index}
                className={`flex gap-3 max-w-[85%] animate-fade-up ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-brand-lavender/20 border border-brand-lavender/30 text-brand-indigo dark:text-brand-lavender flex items-center justify-center font-heading font-bold text-xs flex-shrink-0 select-none">
                    MM
                  </div>
                )}
                
                {/* Bubble */}
                <div 
                  className={`p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed ${
                    isUser 
                      ? 'bg-brand-indigo text-white rounded-tr-none'
                      : 'bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-tl-none text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p className="font-sans whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center animate-fade-up">
            <div className="w-8 h-8 rounded-full bg-brand-lavender/20 border border-brand-lavender/30 text-brand-indigo dark:text-brand-lavender flex items-center justify-center font-heading font-bold text-xs flex-shrink-0 select-none">
              MM
            </div>
            <div className="p-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl rounded-tl-none">
              <div className="flex items-center h-4">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          </div>
        )}

        {/* API Error Box */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 flex items-center gap-3 text-xs select-none max-w-[85%] mr-auto animate-fade-up">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <div className="flex-1">
              <p>{error}</p>
            </div>
            <button 
              onClick={() => handleSend(null)}
              className="px-2 py-1 bg-rose-500 text-white rounded-lg font-semibold hover:bg-rose-600 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input panel & Starters */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-2 flex-shrink-0 flex flex-col gap-3">
        
        {/* Contextual conversation starter chips */}
        <div className="flex flex-col gap-1.5 select-none">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
            <span>Recent Context Starters</span>
            {startersRequest.loading && <RefreshCw className="w-3 h-3 animate-spin" />}
          </div>
          
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 max-w-full">
            {starters.map((starter, idx) => (
              <button
                key={idx}
                onClick={() => handleStarterClick(starter)}
                disabled={loading}
                className="text-[10px] md:text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-brand-indigo/60 hover:text-brand-indigo active:scale-95 transition-all text-left whitespace-nowrap cursor-pointer"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>

        {/* TextInput form */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={loading}
            placeholder={loading ? "MindMate is reflecting..." : "Type your message or tap a starter..."}
            className="flex-1 py-3.5 px-4 text-xs md:text-sm rounded-2xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:border-brand-indigo focus:ring-1 focus:ring-brand-indigo outline-none text-slate-800 dark:text-white transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || loading}
            className="p-3.5 rounded-2xl bg-brand-indigo hover:bg-brand-indigo/90 text-white flex items-center justify-center shadow-lg shadow-brand-indigo/25 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:shadow-none active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <Send className="w-4 h-4 md:w-5 h-5 fill-current" />
          </button>
        </form>

      </div>

    </div>
  );
}
