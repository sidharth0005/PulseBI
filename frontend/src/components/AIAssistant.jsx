import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Send, Sparkles, User, RefreshCw, HelpCircle,
  Lightbulb, ArrowRight, CheckCircle2, TrendingUp, Layers
} from 'lucide-react';

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hello! I am **Pulse Copilot**, your AI Business Intelligence & Strategic Assistant. I analyze real-time sales transactions, evaluate XGBoost demand forecasts, and diagnose RFM customer clusters. How can I assist your executive decisions today?",
      metrics: [
        { label: "Active Transactions", value: "10,000" },
        { label: "Live Models", value: "XGBoost + K-Means" }
      ],
      recommendation: "Try asking a commercial question below or click one of the pre-built prompt pills.",
      suggested_followups: [
        "Forecast sales for the next 30 days",
        "Analyze customer churn and at-risk segments",
        "Which category generates the highest profit margin?",
        "Compare regional sales across North, South, East, and West"
      ]
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (promptToSend) => {
    const text = promptToSend || inputPrompt;
    if (!text.trim() || loading) return;

    // Add user message
    const userMsg = { sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text })
      });
      if (!res.ok) throw new Error('Assistant query failed');
      const data = await res.json();

      const aiMsg = {
        sender: 'ai',
        text: data.answer,
        metrics: data.metrics || [],
        recommendation: data.recommendation,
        suggested_followups: data.suggested_followups || []
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `I encountered an issue querying the analytics pipeline: ${e.message}. Please verify the backend is active.`,
          metrics: [],
          recommendation: null,
          suggested_followups: ["What is our total revenue?"]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'ai',
        text: "Chat cleared. What business insights would you like to explore next?",
        metrics: [],
        recommendation: null,
        suggested_followups: [
          "Forecast sales for the next 30 days",
          "What is our gross profit margin?"
        ]
      }
    ]);
  };

  // Simple formatter for bold text
  const formatText = (txt) => {
    const parts = txt.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            Pulse AI Business Assistant
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/30 rounded-full flex items-center gap-1">
              <Bot className="w-3.5 h-3.5" /> Deterministic NL2Insights + Generative Fallback
            </span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Natural language interface querying real-time transaction data, XGBoost forecasting models, and customer cohorts.
          </p>
        </div>

        <button
          onClick={clearChat}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-lg text-xs font-medium border border-gray-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Suggested Prompt Pills */}
      <div className="flex flex-wrap gap-2 pt-1">
        {[
          "Forecast sales for the next 30 days",
          "What are our total sales and profit?",
          "Analyze customer churn and at-risk segments",
          "Which category has the highest profit margin?",
          "Which payment method is most popular?",
          "Compare regional sales performance",
          "What is the impact of a 10% discount?",
          "Show top selling products leaderboard"
        ].map((pill, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(pill)}
            className="px-3 py-1.5 bg-gray-900 hover:bg-indigo-950/40 border border-gray-800 hover:border-indigo-500/40 text-gray-300 hover:text-indigo-200 rounded-full text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3 h-3 text-indigo-400" />
            {pill}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="glass-card rounded-2xl border border-gray-800 flex flex-col h-[560px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white flex-shrink-0 shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 space-y-3 ${
                  msg.sender === 'user'
                    ? 'bg-brand-600 text-white rounded-tr-none'
                    : 'bg-gray-900 border border-gray-800 text-gray-200 rounded-tl-none shadow-md'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{formatText(msg.text)}</p>

                {/* Structured Metrics Tiles */}
                {msg.metrics && msg.metrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-800/80">
                    {msg.metrics.map((m, mIdx) => (
                      <div key={mIdx} className="bg-gray-950/60 p-2.5 rounded-xl border border-gray-800 text-center">
                        <span className="text-[10px] text-gray-400 block font-medium truncate">{m.label}</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono mt-0.5 block">{m.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Strategic Recommendation Callout */}
                {msg.recommendation && (
                  <div className="p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-200 text-xs flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block mb-0.5">Executive Strategic Play:</strong>
                      {msg.recommendation}
                    </div>
                  </div>
                )}

                {/* Follow-up suggestions */}
                {msg.suggested_followups && msg.suggested_followups.length > 0 && (
                  <div className="pt-2 border-t border-gray-800/60 space-y-1.5">
                    <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Suggested Inquiries:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggested_followups.map((f, fIdx) => (
                        <button
                          key={fIdx}
                          onClick={() => handleSend(f)}
                          className="text-[11px] text-indigo-300 hover:text-indigo-100 hover:underline flex items-center gap-1"
                        >
                          <ArrowRight className="w-3 h-3" />
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-gray-800 flex items-center justify-center text-gray-300 flex-shrink-0 border border-gray-700">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 items-center text-gray-400 text-xs">
              <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white flex-shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 bg-gray-900 border border-gray-800 rounded-xl flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span>
                <span>Synthesizing enterprise data insights & evaluating regressions...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-gray-950/80 border-t border-gray-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask any business question (e.g., 'What is our 30-day forecasted sales?')..."
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500 transition"
            />
            <button
              type="submit"
              disabled={loading || !inputPrompt.trim()}
              className="px-5 py-3 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-md shadow-brand-500/20"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
