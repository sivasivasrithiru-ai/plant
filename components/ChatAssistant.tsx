import React, { useState, useRef, useEffect } from 'react';
import { chatWithBotanist } from '../services/geminiService.ts';
import { ChatMessage } from '../types.ts';

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am your FloraHeal Botanical Assistant. How can I help you care for your plants today?', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await chatWithBotanist(history, input);
      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't reach the archives.", timestamp: Date.now() }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to botanical brain. Please check your network.", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[650px] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 max-w-2xl mx-auto flex-1">
      <div className="bg-emerald-950 p-6 text-white flex items-center justify-between border-b border-emerald-900 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
              <i className="fas fa-user-doctor text-xl"></i>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-4 border-emerald-950 rounded-full"></div>
          </div>
          <div>
            <h3 className="font-black text-lg">Dr. Flora AI</h3>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Master Botanist</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button className="w-8 h-8 rounded-lg hover:bg-emerald-900 flex items-center justify-center text-emerald-400 transition-colors">
              <i className="fas fa-ellipsis-vertical"></i>
           </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
               <div className={`p-5 rounded-3xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-none' 
                  : 'bg-white text-emerald-950 rounded-tl-none border border-emerald-50'
              }`}>
                <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
              <span className="text-[10px] font-black text-slate-300 mt-2 px-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white p-5 rounded-3xl rounded-tl-none border border-emerald-50 shadow-sm">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-emerald-200 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-300 rounded-full animate-bounce delay-150"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-300"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-slate-50">
        <div className="relative group">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe your plant symptoms..."
            className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl pl-6 pr-14 py-4 text-sm font-bold text-emerald-950 focus:outline-none focus:border-emerald-100 transition-all placeholder:text-slate-300 shadow-inner"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 w-10 h-10 bg-emerald-950 text-white rounded-xl flex items-center justify-center hover:bg-emerald-800 disabled:opacity-30 disabled:hover:bg-emerald-950 transition-all shadow-lg active:scale-90"
          >
            <i className="fas fa-paper-plane text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatAssistant;