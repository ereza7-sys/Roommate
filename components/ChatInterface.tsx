import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Wand2, ShoppingBag } from 'lucide-react';
import { Message, Role } from '../types';

interface ChatInterfaceProps {
  chatHistory: Message[];
  onSendMessage: (text: string, mode: 'chat' | 'edit') => void;
  isProcessing: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatHistory, onSendMessage, isProcessing }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSend = (mode: 'chat' | 'edit') => {
    if (!inputValue.trim() || isProcessing) return;
    onSendMessage(inputValue, mode);
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend('chat');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm z-10">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Design Assistant
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Ask questions or command visual edits.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {chatHistory.length === 0 && (
          <div className="text-center text-slate-500 mt-10">
            <p className="mb-2">👋 Hi there!</p>
            <p className="text-sm">I can redesign your room or answer questions about decor.</p>
            <div className="mt-4 grid grid-cols-1 gap-2 text-xs">
              <button onClick={() => setInputValue("Where can I find a similar rug?")} className="p-2 bg-slate-800 rounded hover:bg-slate-700 transition">
                "Where can I find a similar rug?"
              </button>
              <button onClick={() => setInputValue("Make the walls sage green")} className="p-2 bg-slate-800 rounded hover:bg-slate-700 transition">
                "Make the walls sage green"
              </button>
            </div>
          </div>
        )}
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === Role.USER
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : msg.isError 
                    ? 'bg-red-900/50 text-red-200 border border-red-800 rounded-bl-none'
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-3 rounded-2xl rounded-bl-none border border-slate-700">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="w-full bg-slate-800 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20 mb-3"
        />
        <div className="flex gap-2">
           <button
            onClick={() => handleSend('chat')}
            disabled={isProcessing || !inputValue.trim()}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={16} />
            Ask
          </button>
          <button
            onClick={() => handleSend('edit')}
            disabled={isProcessing || !inputValue.trim()}
            className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Wand2 size={16} />
            Visualize
          </button>
        </div>
        <div className="flex flex-col items-center mt-3 gap-1">
          <p className="text-[10px] text-slate-500 text-center">
            "Visualize" edits the image. "Ask" chats about the design.
          </p>
          <p className="text-[10px] text-slate-700 font-medium">
            Copyright &copy; by REZA EINIFAR
          </p>
        </div>
      </div>
    </div>
  );
};