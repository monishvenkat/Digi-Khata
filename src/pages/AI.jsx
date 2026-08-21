import { useState, useEffect, useRef } from "react";
import { Bot, Send, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { firestoreService } from "../services/firestoreService";
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';

export default function AI() {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: "Hello! I am your Digi-Khata AI assistant. I have access to your ledger. How can I help you today?"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  // Fetch real data for context
  const { data: customers = [] } = useQuery({
    queryKey: ['customers', currentUser?.uid],
    queryFn: () => firestoreService.getCustomers(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions', currentUser?.uid],
    queryFn: () => firestoreService.getTransactions(currentUser?.uid),
    enabled: !!currentUser?.uid
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      setError("Please add your VITE_GEMINI_API_KEY to the .env.local file first!");
      return;
    }
    setError("");

    const userMessage = inputText.trim();
    setInputText("");
    
    // Add user message to UI immediately
    const newMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey });

      // Construct business context
      const businessContext = `
        You are 'Khata AI', a helpful, professional, and friendly AI assistant for a shopkeeper using the Digi-Khata app.
        You help them analyze their business, draft polite reminder messages, and understand their ledger.
        
        CURRENT BUSINESS DATA:
        Total Customers: ${customers.length}
        Customers List (JSON): ${JSON.stringify(customers.map(c => ({ name: c.name, phone: c.phone, balance: c.balance })))}
        Recent Transactions (JSON): ${JSON.stringify(transactions.slice(0, 10).map(t => ({ type: t.type, amount: t.amount, date: t.date, note: t.note, customerId: t.customerId })))}
        
        INSTRUCTIONS:
        1. Always format your responses clearly using Markdown.
        2. If drafting a message for a customer, write it nicely and include their exact pending balance.
        3. Be concise and friendly.
      `;

      // Convert history to Gemini format
      const historyContents = newMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: historyContents,
        config: {
          systemInstruction: businessContext,
          temperature: 0.7,
        }
      });

      setMessages([...newMessages, { role: 'model', text: response.text }]);
    } catch (err) {
      console.error("Gemini API Error:", err);
      setMessages([...newMessages, { 
        role: 'model', 
        text: `Sorry, I ran into an error connecting to the AI.\n\n**Error Details:** \`${err.message || JSON.stringify(err)}\`\n\nPlease make sure your API key is valid and you have an internet connection.` 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-in fade-in duration-500 pb-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-heading mb-1">Khata AI Assistant</h1>
          <p className="text-body text-sm">Chat with your ledger data directly</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 bg-card border border-border rounded-2xl shadow-sm flex flex-col overflow-hidden">
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 sm:gap-4 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              
              {/* Avatar */}
              <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-primary-600 text-white font-bold text-xs sm:text-sm' 
                  : 'bg-primary-100 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-900/50'
              }`}>
                {msg.role === 'user' ? (currentUser?.email?.[0]?.toUpperCase() || 'U') : <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-500" />}
              </div>
              
              {/* Bubble */}
              <div className={`rounded-2xl p-4 sm:p-5 text-sm shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-primary-600 text-white rounded-tr-sm' 
                  : 'bg-white dark:bg-slate-800 border border-border rounded-tl-sm text-heading prose prose-sm dark:prose-invert prose-p:leading-relaxed max-w-none'
              }`}>
                {msg.role === 'user' ? (
                  <p>{msg.text}</p>
                ) : (
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-4 max-w-3xl">
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex-shrink-0 flex items-center justify-center border border-primary-200 dark:border-primary-900/50">
                <Bot className="w-5 h-5 text-primary-600 dark:text-primary-500" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-border rounded-2xl rounded-tl-sm p-5 shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-primary-500 animate-spin" />
                <span className="text-sm text-body font-medium">Khata AI is thinking...</span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 border-t border-border flex items-end gap-2 sm:gap-3">
          <textarea 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask about dues, ask to draft a reminder..." 
            className="flex-1 bg-slate-50 dark:bg-slate-900/50 border border-border rounded-xl px-4 py-3 text-sm text-heading placeholder-body outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all resize-none min-h-[44px] max-h-[120px]"
            rows={1}
          />
          <button 
            onClick={handleSend}
            disabled={!inputText.trim() || isTyping}
            className="w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 sm:w-5 sm:h-5 ml-1" />
          </button>
        </div>

      </div>
    </div>
  );
}