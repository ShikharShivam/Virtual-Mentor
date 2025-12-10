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
              body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
              h1, h2, h3 { color: #333; }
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
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-6 py-5 shadow-lg backdrop-blur-sm border ${
          isUser
            ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white rounded-tr-none border-transparent shadow-[0_0_15px_rgba(139,92,246,0.3)]'
            : 'bg-slate-900/80 border-slate-700/50 text-slate-200 rounded-tl-none shadow-[0_0_10px_rgba(0,0,0,0.3)]'
        }`}
      >
        <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : 'prose-invert'} prose-p:text-slate-200 prose-headings:text-white prose-strong:text-cyan-400 prose-code:text-fuchsia-300`}>
          {/* Simple line break rendering for demo. Ideally use a Markdown parser */}
          {message.text.split('\n').map((line, i) => (
            <div key={i} className="min-h-[1.5rem]">
              {line}
            </div>
          ))}
        </div>
        
        {isPdf && !isUser && (
          <button
            onClick={handlePrint}
            className="mt-4 flex items-center gap-2 bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/20 hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-all text-sm font-medium"
          >
            <i className="fa-solid fa-file-pdf"></i>
            Print/Save as PDF
          </button>
        )}
        
        <div className={`text-[10px] mt-2 opacity-60 ${isUser ? 'text-violet-200' : 'text-slate-400'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;