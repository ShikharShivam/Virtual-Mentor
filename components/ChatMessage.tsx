import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;
  const isPdf = message.isPdfNote;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>ExamGuru PDF Note</title>
            <style>
              body { font-family: "Century Schoolbook", serif; padding: 40px; line-height: 1.6; font-size: 14pt; }
              h1, h2, h3 { color: #000; border-bottom: 2px solid #b45309; padding-bottom: 10px; }
              strong { color: #b45309; }
              code { background: #f4f4f4; padding: 2px 5px; border-radius: 4px; }
              pre { background: #f4f4f4; padding: 10px; border-radius: 8px; overflow-x: auto; }
            </style>
          </head>
          <body>
            ${message.text.replace(/\n/g, '<br/>')}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className={`flex w-full mb-8 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] sm:max-w-[80%] rounded-xl px-8 py-6 shadow-2xl border-2 ${
          isUser
            ? 'bg-gradient-to-br from-red-700 via-orange-600 to-amber-500 text-white border-amber-400/50 rounded-tr-none shadow-[0_0_20px_rgba(255,140,0,0.4)]'
            : 'bg-black border-amber-600/60 text-amber-100 rounded-tl-none shadow-[0_0_15px_rgba(218,165,32,0.2)]'
        }`}
      >
        {/* Increased text size to text-xl for readability as requested */}
        <div className={`prose prose-lg max-w-none ${isUser ? 'prose-invert' : 'prose-invert'} prose-p:text-inherit prose-headings:text-amber-400 prose-strong:text-amber-300 prose-code:text-orange-200 leading-relaxed font-serif`}>
          {message.text.split('\n').map((line, i) => (
            <div key={i} className="min-h-[1.5rem]">
              {line}
            </div>
          ))}
        </div>
        
        {isPdf && !isUser && (
          <button
            onClick={handlePrint}
            className="mt-6 flex items-center gap-3 bg-red-900/40 border border-red-500 text-red-300 px-6 py-3 rounded hover:bg-red-800/60 hover:shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all text-lg font-bold uppercase tracking-wider"
          >
            <i className="fa-solid fa-file-pdf"></i>
            Print / PDF
          </button>
        )}
        
        <div className={`text-sm mt-3 font-bold tracking-widest uppercase opacity-70 ${isUser ? 'text-amber-100' : 'text-amber-700'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;