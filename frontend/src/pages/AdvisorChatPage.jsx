import ReactMarkdown from 'react-markdown';
import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Sparkles, Send, RefreshCw, User, BookOpen,
  HelpCircle, Trash2, Copy, Check, ArrowRight
} from 'lucide-react';
import { api } from '../api/client';

const FEATURED_PROMPTS = [
  {
    title: "Highest Yield Corridors",
    query: "Which location in Pune provides the highest rental yield and tenant demand?",
    category: "Rental Analytics"
  },
  {
    title: "Baner vs Wakad Benchmark",
    query: "Is Baner better than Wakad for 5-year investment and price appreciation?",
    category: "Corridor Comparison"
  },
  {
    title: "Buy vs Rent Framework",
    query: "Should I buy a 2 BHK apartment in Pune or continue renting in 2026?",
    category: "Financial Strategy"
  },
  {
    title: "Tax Advantages & 24(b)",
    query: "What are the tax deductions on home loan interest and principal in India?",
    category: "Tax & Legal"
  }
];

export function AdvisorChatPage({ onSelectProperty, setActivePage }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: (
        "### 🤖 Welcome to ESTATELQ AI Advisor\n\n" +
        "I am your institutional real estate investment copilot, connected via **Retrieval-Augmented Generation (RAG)** to our real estate dataset, micro-market pricing indices, and financial tax models.\n\n" +
        "**How can I assist your property research today?**\n" +
        "- Compare appreciation velocity across Pune growth corridors (Baner, Wakad, Hinjewadi, Kharadi, Kothrud)\n" +
        "- Analyze Gross vs Net Rental Yields and Price-to-Rent ratios\n" +
        "- Verify whether a specific project valuation is rational or inflated\n" +
        "- Formulate tax-optimized home loan structures (Section 24b & 80C)"
      ),
      citations: [],
      source: 'SYSTEM'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (msgText) => {
    const text = msgText || inputMessage;
    if (!text.trim() || loading) return;

    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const historyPayload = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await api.sendChatMessage(text, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          citations: res.citations || [],
          source: res.source
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: '⚠️ I encountered an issue retrieving live knowledge. Please ensure the backend is active on port 8000.',
          citations: [],
          source: 'ERROR'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: '👋 History cleared. Ask me any new real estate investment or market questions!',
        citations: []
      }
    ]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
            <Bot className="w-4 h-4" />
            <span>Generative RAG Advisor</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            ESTATELQ AI Real Estate Advisor 🤖
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Vector DB Active (FAISS)
          </span>
          <button
            onClick={handleClearChat}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-navy-800 transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Chat Interface Window */}
      <div className="glass-panel rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col h-[650px] shadow-2xl overflow-hidden">
        {/* Messages Feed */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5 bg-slate-50/50 dark:bg-navy-950/40">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-purple text-white flex items-center justify-center shrink-0 mt-0.5 shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`relative max-w-[85%] sm:max-w-[78%] p-5 rounded-3xl ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white rounded-br-none shadow-lg'
                    : 'bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none shadow-md'
                }`}
              >
                {/* Copy Button for Assistant */}
                {m.role === 'assistant' && (
                  <button
                    onClick={() => copyToClipboard(m.content, idx)}
                    className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    title="Copy response"
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}

                {/* Content Render */}
                <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed">
                <ReactMarkdown>
                {m.content.replace(/\\([*#_`>])/g, '$1')}
                </ReactMarkdown>
                </div>

                {/* Citations / Knowledge Grounding */}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      Retrieved Knowledge Sources:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.citations.map((cite, cIdx) => (
                        <div
                          key={cIdx}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-brand-500/10 text-brand-600 dark:text-brand-300 border border-brand-500/20 flex items-center gap-1"
                        >
                          <span>📚 {cite.title}</span>
                          <span className="opacity-75">({Math.round(cite.relevance_score * 100)}% match)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-2xl bg-slate-200 dark:bg-navy-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 items-center text-slate-400 text-xs">
              <div className="w-8 h-8 rounded-2xl bg-brand-500/20 text-brand-600 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="animate-pulse">Retrieving contextual knowledge embeddings & synthesizing institutional response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Featured Suggested Questions Bar */}
        {messages.length <= 2 && (
          <div className="px-6 py-3 bg-slate-100/70 dark:bg-navy-950 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <div className="text-[11px] font-bold text-slate-400 mb-2">Frequently Asked Investment Questions:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FEATURED_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item.query)}
                  className="p-2.5 rounded-xl text-left bg-white dark:bg-navy-900 hover:border-brand-500 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs transition-all flex items-center justify-between group shadow-sm"
                >
                  <div className="truncate pr-2">
                    <span className="font-bold block text-[11px] text-brand-600 dark:text-brand-400">{item.title}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block">{item.query}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 bg-white dark:bg-navy-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 shrink-0"
        >
          <input
            type="text"
            placeholder="Ask about rental yields, buy vs rent analysis, specific projects, or price projections..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            className="flex-1 px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || loading}
            className="px-5 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-brand-500/30 transition-all flex items-center gap-2 shrink-0"
          >
            <span>Ask Advisor</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
