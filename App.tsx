import React, { useState, useEffect, useRef } from 'react';
import ChatMessage from './components/ChatMessage';
import VoiceModal from './components/VoiceModal';
import { GeminiService } from './services/geminiService';
import { LiveService } from './services/liveService';
import { Message, Role, LiveConnectionState } from './types';

// Initialize services immediately to handle setup
const API_KEY = process.env.API_KEY || '';
const geminiService = new GeminiService(API_KEY);
const liveService = new LiveService(API_KEY);

const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  role: Role.MODEL,
  text: "Namaste! Aap kaunsa exam target kar rahe hain?\nKis feature se shuru karein—/mentor, /plan, /mocktest, /syllabus, /pdfnotes, ya /voice?",
  timestamp: new Date()
};

function App() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Voice State
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<LiveConnectionState>(LiveConnectionState.DISCONNECTED);
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    if (inputText.trim() === '/voice') {
      handleVoiceToggle();
      setInputText('');
      return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const responseText = await geminiService.sendMessage(userMsg.text);
      
      const isPdf = userMsg.text.startsWith('/pdfnotes') || responseText.includes("# PDF Notes:");

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        text: responseText,
        timestamp: new Date(),
        isPdfNote: isPdf
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.SYSTEM,
        text: "Sorry, I encountered an error connecting to the Mentor. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceToggle = async () => {
    if (isVoiceOpen) {
      // Close voice
      setIsVoiceOpen(false);
      await liveService.disconnect();
      setVoiceStatus(LiveConnectionState.DISCONNECTED);
      setAudioAnalyser(null);
    } else {
      // Open voice
      setIsVoiceOpen(true);
      liveService.connect({
        onConnectionStateChange: (state) => setVoiceStatus(state as LiveConnectionState),
        onAudioData: (analyser) => setAudioAnalyser(analyser),
        onError: (err) => {
           alert("Voice Error: " + err);
           setIsVoiceOpen(false);
        }
      });
    }
  };

  const handleQuickCommand = (cmd: string) => {
    setInputText(cmd + " ");
    const inputEl = document.getElementById('chat-input') as HTMLInputElement;
    if(inputEl) inputEl.focus();
  };

  const quickCommands = [
    { label: 'Start', cmd: '/start', icon: 'fa-flag', color: 'text-emerald-400' },
    { label: 'Mentor', cmd: '/mentor', icon: 'fa-chalkboard-user', color: 'text-cyan-400' },
    { label: 'Plan', cmd: '/plan', icon: 'fa-calendar-check', color: 'text-violet-400' },
    { label: 'Mock Test', cmd: '/mocktest', icon: 'fa-pen-to-square', color: 'text-fuchsia-400' },
    { label: 'Syllabus', cmd: '/syllabus', icon: 'fa-list-check', color: 'text-yellow-400' },
    { label: 'PDF Notes', cmd: '/pdfnotes', icon: 'fa-file-pdf', color: 'text-rose-400' },
    { label: 'Doubt', cmd: '/doubt', icon: 'fa-circle-question', color: 'text-orange-400' },
  ];

  return (
    <div className="flex h-screen bg-[#020617] bg-grid font-sans text-slate-200 overflow-hidden relative">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-900/20 rounded-full blur-[120px]"></div>
      </div>

      {/* Sidebar - Desktop */}
      <div className="hidden md:flex flex-col w-72 bg-slate-900/40 backdrop-blur-xl border-r border-white/5 relative z-10 shadow-2xl">
        <div className="p-8 border-b border-white/5 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-xl flex items-center justify-center text-white font-bold shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            <i className="fa-solid fa-graduation-cap"></i>
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 brand-font tracking-tight">ExamGuru</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 px-3 mt-2">Command Center</div>
          {quickCommands.map((q) => (
            <button
              key={q.cmd}
              onClick={() => handleQuickCommand(q.cmd)}
              className="group w-full flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-300 border border-transparent hover:border-white/5 hover:shadow-[0_0_20px_rgba(0,0,0,0.2)]"
            >
              <div className={`w-8 h-8 rounded-lg bg-slate-800/80 flex items-center justify-center group-hover:scale-110 transition-transform ${q.color} shadow-sm`}>
                 <i className={`fa-solid ${q.icon}`}></i>
              </div>
              <span className="font-medium tracking-wide text-sm">{q.label}</span>
            </button>
          ))}

          <div className="mt-8 px-2">
             <button
               onClick={handleVoiceToggle}
               className="group w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white p-4 rounded-2xl shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all flex items-center justify-center gap-3 font-bold tracking-wide border border-cyan-400/20"
             >
               <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
               </span>
               Start Live Session
             </button>
          </div>
        </div>
        
        <div className="p-5 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 flex items-center justify-center text-white border border-white/10 shadow-lg">
              <i className="fa-solid fa-user-astronaut"></i>
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Student Account</div>
              <div className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium shadow-emerald-500/20">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_5px_rgba(52,211,153,0.8)]"></span>
                System Online
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative z-10">
        {/* Mobile Header */}
        <div className="md:hidden h-16 bg-slate-900/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4 sticky top-0 z-20">
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                EG
              </div>
              <span className="font-bold text-lg text-white brand-font">ExamGuru</span>
           </div>
           <button onClick={handleVoiceToggle} className="text-cyan-400 p-2 bg-cyan-400/10 rounded-full">
             <i className="fa-solid fa-microphone-lines text-xl"></i>
           </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scrollbar-hide">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start w-full">
              <div className="bg-slate-800/80 border border-white/5 rounded-2xl rounded-tl-none px-6 py-4 shadow-lg flex items-center gap-2">
                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce shadow-[0_0_10px_rgba(34,211,238,0.8)]"></span>
                <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce delay-75 shadow-[0_0_10px_rgba(232,121,249,0.8)]"></span>
                <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-150 shadow-[0_0_10px_rgba(167,139,250,0.8)]"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-8">
          <div className="max-w-4xl mx-auto relative flex items-center gap-2">
            <div className="absolute left-6 text-slate-500 text-lg">
                <i className="fa-solid fa-chevron-right"></i>
            </div>
            <input
              id="chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Enter command (e.g., /mentor) or ask your doubt..."
              className="w-full bg-slate-900/90 border border-white/10 text-white text-base rounded-2xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 block pl-12 pr-16 p-5 shadow-2xl transition-all placeholder-slate-500 backdrop-blur-xl"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputText.trim()}
              className="absolute right-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl px-5 py-3 transition-all shadow-lg hover:shadow-[0_0_15px_rgba(139,92,246,0.4)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
          <div className="text-center mt-3 text-[10px] text-slate-500 tracking-wider uppercase font-medium">
            AI-powered Mentor • Accuracy may vary
          </div>
        </div>

        {/* Voice Overlay */}
        <VoiceModal 
          isOpen={isVoiceOpen} 
          onClose={handleVoiceToggle} 
          status={voiceStatus}
          analyser={audioAnalyser}
        />

      </div>
    </div>
  );
}

export default App;