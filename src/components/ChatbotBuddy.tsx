import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, Send, X, Bot, Sparkles, RefreshCw, User } from "lucide-react";
import { ChatMessage, StyleAnalysis } from "../types";

interface ChatbotBuddyProps {
  analysis: StyleAnalysis | null;
  occasion: string;
  gender: string;
  chatHistory: ChatMessage[];
  onSendMessage: (msg: string) => void;
  isGeneratingReply: boolean;
}

const CHIP_SHORTCUTS = [
  "How can I accessorize my office fit?",
  "What shoes should I wear with a trench coat?",
  "Recommend a watch match for deep autumn palette",
  "Is my face shape fits rectangular spectacles?"
];

export default function ChatbotBuddy({
  analysis,
  occasion,
  gender,
  chatHistory,
  onSendMessage,
  isGeneratingReply
}: ChatbotBuddyProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory, chatOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGeneratingReply) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  const selectChip = (chip: string) => {
    if (isGeneratingReply) return;
    onSendMessage(chip);
  };

  return (
    <>
      {/* Floating Trigger Icon Shield */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setChatOpen(!chatOpen)}
          id="btn-buddy-trigger"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="p-4 rounded-full bg-gradient-to-r from-gold-dark to-gold-accent hover:from-gold-accent hover:to-gold-light text-slate-950 shadow-2xl relative flex items-center justify-center border border-white/10 group"
          title="Chat with Buddy"
        >
          {/* Glowing ripple accent */}
          <span className="absolute inset-0 rounded-full bg-gold-accent/40 animate-ping opacity-60 scale-105 pointer-events-none" />
          <MessageSquare className="w-6 h-6 text-slate-950 relative z-10" />
        </motion.button>
      </div>

      {/* Slide-out Sidebar chat drawer panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="fixed top-24 bottom-6 right-6 w-[360px] sm:w-[420px] bg-slate-950/95 border border-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 flex flex-col justify-between overflow-hidden backdrop-blur-lg"
          >
            {/* Header section with brand */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-slate-950 rounded-xl border border-gold-accent/20">
                  <Bot className="w-5 h-5 text-gold-accent" />
                </div>
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-gold-accent uppercase font-bold block">AI Companion</span>
                  <h4 className="text-sm font-display font-semibold text-white tracking-tight">Stylist Buddy</h4>
                </div>
              </div>

              <button
                onClick={() => setChatOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-850 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conversation Flow */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
              {/* If companion context is active */}
              {analysis && (
                <div className="p-3 rounded-xl bg-gold-dark/5 border border-gold-accent/15 text-[11px] text-slate-350 font-light flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 mt-0.5 text-gold-accent flex-shrink-0" />
                  <span>
                    Buddy is currently aware of your <strong>{analysis.seasonalPalette}</strong> undertone and body structure profile.
                  </span>
                </div>
              )}

              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <Bot className="w-10 h-10 text-slate-700" />
                  <p className="text-xs text-slate-450 max-w-xs font-light">
                    “Drape yourself in style. What are we styling today? Ask me about color palettes or coordinating shoes!”
                  </p>
                </div>
              ) : (
                chatHistory.map((msg) => {
                  const isUser = msg.sender === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 items-end ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-3.5 h-3.5 text-gold-accent" />
                        </div>
                      )}
                      
                      <div
                        className={`max-w-[76%] rounded-2xl p-3 text-xs leading-relaxed font-light ${
                          isUser
                            ? "bg-gold-dark text-slate-950 font-medium rounded-br-none"
                            : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none"
                        }`}
                      >
                        {msg.text}
                      </div>

                      {isUser && (
                        <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center flex-shrink-0">
                          <User className="w-3.5 h-3.5 text-gold-accent" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {isGeneratingReply && (
                <div className="flex gap-2.5 items-center justify-start text-slate-400">
                  <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5 text-gold-accent" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-light text-slate-500 tracking-wider">
                    <RefreshCw className="w-3 h-3 animate-spin text-gold-accent" />
                    BUDDY IS WRITING...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick action helper chip shortcuts */}
            <div className="p-3 border-t border-slate-900 bg-slate-950 space-y-1.5">
              {chatHistory.length < 5 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1 select-none no-scrollbar">
                  {CHIP_SHORTCUTS.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectChip(chip)}
                      disabled={isGeneratingReply}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 text-[10px] font-light text-slate-400 hover:text-white border border-slate-850 transition-all flex-shrink-0"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Form field */}
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Styling consultation, type here..."
                  className="flex-1 bg-slate-900 border border-slate-800 focus:border-gold-accent rounded-xl px-3.5 py-3 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isGeneratingReply}
                  className="px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-gold-accent hover:bg-slate-850 text-gold-accent hover:text-white transition-all duration-300 disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
