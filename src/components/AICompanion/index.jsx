import { useState, useEffect, useRef, useMemo } from 'react';
import { Send, Trash2, Sparkles, MessageCircle, AlertCircle } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { useAIChat } from '../../hooks/useAIChat';
import { getChatStarters } from '../../utils/staticContent';
import { CrisisResources } from '../CrisisResources';
import { LIMITS } from '../../utils/security';

export function AICompanion() {
  const { state } = useWellness();
  const { moodHistory } = state;
  const { messages, loading, error, sendMessage, clearChat } = useAIChat();

  const [inputVal, setInputVal] = useState('');
  const [lastFailedMessage, setLastFailedMessage] = useState('');
  const messagesEndRef = useRef(null);

  const latestLog = moodHistory.length > 0 ? moodHistory[moodHistory.length - 1] : null;
  const starters = useMemo(() => getChatStarters(latestLog), [latestLog]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e, retryText) => {
    e?.preventDefault();
    const textToSend = (retryText ?? inputVal).trim();
    if (!textToSend || loading) return;

    setInputVal('');
    setLastFailedMessage(textToSend);
    await sendMessage(textToSend);
  };

  const handleStarterClick = async (starter) => {
    if (loading) return;
    setLastFailedMessage(starter);
    await sendMessage(starter);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-4 h-[calc(100vh-80px-64px)] md:h-[calc(100vh-64px)] flex flex-col justify-between text-slate-800 dark:text-slate-200">

      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-indigo/10 flex items-center justify-center text-brand-indigo" aria-hidden="true">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white leading-tight">
              MindMate AI
            </h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Personalized Coping &amp; Mentorship Senior
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearChat}
            aria-label="Clear chat history"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-rose-500 hover:text-rose-500 text-xs font-semibold text-slate-500 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      <div
        className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 min-h-0"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Chat messages"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto animate-fade-up">
            <div className="w-16 h-16 rounded-3xl bg-brand-indigo/10 text-brand-indigo flex items-center justify-center mb-4" aria-hidden="true">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="font-heading font-extrabold text-lg text-slate-800 dark:text-white mb-2">
              Welcome to MindMate AI
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans mb-4">
              I&apos;m your senior buddy for exam stress. Messages are stored locally and sent to OpenAI to generate responses.
            </p>
            <CrisisResources compact />
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={`${msg.timestamp}-${index}`}
                className={`flex gap-3 max-w-[85%] animate-fade-up ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-brand-lavender/20 border border-brand-lavender/30 text-brand-indigo dark:text-brand-lavender flex items-center justify-center font-heading font-bold text-xs flex-shrink-0" aria-hidden="true">
                    MM
                  </div>
                )}
                <div className={`p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-brand-indigo text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-tl-none text-slate-800 dark:text-slate-200'
                }`}>
                  <p className="font-sans whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex gap-3 max-w-[85%] mr-auto items-center animate-fade-up" aria-live="polite" aria-label="MindMate is typing">
            <div className="w-8 h-8 rounded-full bg-brand-lavender/20 border border-brand-lavender/30 text-brand-indigo flex items-center justify-center font-heading font-bold text-xs flex-shrink-0" aria-hidden="true">MM</div>
            <div className="p-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 rounded-2xl rounded-tl-none">
              <div className="flex items-center h-4" aria-hidden="true">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 flex items-center gap-3 text-xs max-w-[85%] mr-auto animate-fade-up">
            <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <div className="flex-1">
              <p>{error}</p>
            </div>
            <button
              type="button"
              onClick={() => handleSend(null, lastFailedMessage)}
              className="px-2 py-1 bg-rose-500 text-white rounded-lg font-semibold hover:bg-rose-600 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-2 flex-shrink-0 flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase" id="starter-label">
            Conversation Starters
          </p>
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 max-w-full" role="group" aria-labelledby="starter-label">
            {starters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => handleStarterClick(starter)}
                disabled={loading}
                className="text-[10px] md:text-xs px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-brand-indigo/60 hover:text-brand-indigo active:scale-95 transition-all text-left whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {starter}
              </button>
            ))}
          </div>
        </div>

        <CrisisResources />

        <form onSubmit={handleSend} className="flex gap-2">
          <label htmlFor="chat-input" className="sr-only">Type your message to MindMate</label>
          <input
            id="chat-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={loading}
            maxLength={LIMITS.CHAT_MESSAGE}
            placeholder={loading ? 'MindMate is reflecting...' : 'Type your message or tap a starter...'}
            className="flex-1 py-3.5 px-4 text-xs md:text-sm rounded-2xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:border-brand-indigo focus:ring-1 focus:ring-brand-indigo outline-none text-slate-800 dark:text-white transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || loading}
            aria-label="Send message"
            className="p-3.5 rounded-2xl bg-brand-indigo hover:bg-brand-indigo/90 text-white flex items-center justify-center shadow-lg shadow-brand-indigo/25 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 disabled:shadow-none active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <Send className="w-4 h-4 md:w-5 h-5 fill-current" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
