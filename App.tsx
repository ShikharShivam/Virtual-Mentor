import React, { useState, useEffect, useRef } from 'react';
import ChatMessage from './components/ChatMessage';
import VoiceModal from './components/VoiceModal';
import { GeminiService } from './services/geminiService';
import { LiveService } from './services/liveService';
import { Message, Role, LiveConnectionState } from './types';

// Initialize services
const API_KEY = process.env.API_KEY || '';
const geminiService = new GeminiService(API_KEY);
const liveService = new LiveService(API_KEY);

const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  role: Role.MODEL,
  text: "Hello! I am your Virtual Mentor. I can help you prepare for competitive exams in any language. Which exam are you targeting?\n\nStart with: /mentor, /plan, /mocktest, /syllabus, /pdfnotes, or /voice.",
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
      setIsVoiceOpen(false);
      await liveService.disconnect();
      setVoiceStatus(LiveConnectionState.DISCONNECTED);
      setAudioAnalyser(null);
    } else {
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

  // Lava Gold Theme Colors for buttons
  const quickCommands = [
    { label: 'Start', cmd: '/start', icon: 'fa-flag', color: 'text-amber-400' },
    { label: 'Mentor', cmd: '/mentor', icon: 'fa-chalkboard-user', color: 'text-orange-400' },
    { label: 'Plan', cmd: '/plan', icon: 'fa-calendar-check', color: 'text-amber-200' },
    { label: 'Mock Test', cmd: '/mocktest', icon: 'fa-pen-to-square', color: 'text-red-400' },
    { label: 'Syllabus', cmd: '/syllabus', icon: 'fa-list-check', color: 'text-yellow-400' },
    { label: 'PDF Notes', cmd: '/pdfnotes', icon: 'fa-file-pdf', color: 'text-orange-300' },
    { label: 'Doubt', cmd: '/doubt', icon: 'fa-circle-question', color: 'text-red-500' },
  ];

  return (
    <div className="flex h-screen bg-black font-serif text-amber-50 overflow-hidden relative">
      
      {/* Background Magma Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0 bg-magma">
        {/* Subtle texture or glowing orbs could go here if CSS bg-magma isn't enough */}
      </div>

      {/* Sidebar - Desktop */}
      <div className="hidden md:flex flex-col w-80 bg-black border-r-2 border-amber-800/40 relative z-10 shadow-[5px_0_30px_rgba(0,0,0,1)]">
        <div className="p-10 border-b-2 border-amber-900/30 flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-red-600 rounded-none transform rotate-45 flex items-center justify-center text-black font-bold shadow-[0_0_20px_rgba(245,158,11,0.6)] outline outline-1 outline-amber-300">
            <i className="fa-solid fa-graduation-cap -rotate-45 text-xl"></i>
          </div>
          <h1 className="text-3xl font-bold text-amber-400 tracking-wider uppercase drop-shadow-md">Virtual Mentor</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          <div className="text-xs font-bold text-amber-700 uppercase tracking-[0.3em] mb-6 px-3 border-b border-amber-900/30 pb-2">Control Deck</div>
          {quickCommands.map((q) => (
            <button
              key={q.cmd}
              onClick={() => handleQuickCommand(q.cmd)}
              className="group w-full flex items-center gap-5 px-5 py-4 text-amber-200/70 hover:text-amber-50 hover:bg-amber-900/20 transition-all duration-300 border-l-4 border-transparent hover:border-amber-500"
            >
              <div className={`w-8 text-center text-xl transition-transform group-hover:scale-110 ${q.color} drop-shadow-sm`}>
                 <i className={`fa-solid ${q.icon}`}></i>
              </div>
              <span className="font-bold tracking-widest text-lg font-serif">{q.label}</span>
            </button>
          ))}

          <div className="mt-12 px-2">
             <button
               onClick={handleVoiceToggle}
               className="group w-full bg-gradient-to-r from-red-700 to-orange-600 hover:from-red-600 hover:to-orange-500 text-white p-5 shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(249,115,22,0.5)] transition-all flex items-center justify-center gap-3 font-bold text-lg tracking-widest border-2 border-red-900"
             >
               <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-300"></span>
               </span>
               LIVE SESSION
             </button>
          </div>
        </div>
        
        <div className="p-6 border-t-2 border-amber-900/30 bg-gray-950">
          <div className="flex items-center gap-4 px-2">
            <div className="w-12 h-12 rounded-full border-2 border-amber-600/50 bg-black flex items-center justify-center text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
              <i className="fa-solid fa-user-astronaut text-xl"></i>
            </div>
            <div>
              <div className="text-lg font-bold text-amber-100 uppercase tracking-wider">Candidate</div>
              <div className="text-sm text-green-500 flex items-center gap-2 font-bold tracking-wide">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                ACTIVE
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative z-10">
        {/* Mobile Header */}
        <div className="md:hidden h-20 bg-black border-b-2 border-amber-900/50 flex items-center justify-between px-6 sticky top-0 z-20 shadow-lg">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-black font-bold transform rotate-45 border border-amber-300">
                <span className="-rotate-45 text-lg">VM</span>
              </div>
              <span className="font-bold text-2xl text-amber-400 tracking-wider">Virtual Mentor</span>
           </div>
           <button onClick={handleVoiceToggle} className="text-amber-500 p-3 bg-amber-900/20 rounded-full border border-amber-700/50">
             <i className="fa-solid fa-microphone-lines text-2xl"></i>
           </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12 space-y-8 scrollbar-hide">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start w-full">
              <div className="bg-black border border-amber-700/50 px-8 py-5 shadow-[0_0_15px_rgba(245,158,11,0.2)] flex items-center gap-3">
                <span className="w-3 h-3 bg-red-600 rounded-full animate-bounce"></span>
                <span className="w-3 h-3 bg-orange-500 rounded-full animate-bounce delay-75"></span>
                <span className="w-3 h-3 bg-amber-400 rounded-full animate-bounce delay-150"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 md:p-10 bg-black/80 backdrop-blur-sm border-t-2 border-amber-900/30">
          <div className="max-w-5xl mx-auto relative flex items-center gap-4">
            <div className="absolute left-6 text-amber-700 text-2xl">
                <i className="fa-solid fa-angle-right"></i>
            </div>
            <input
              id="chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Command the Mentor..."
              className="w-full bg-gray-950 border-2 border-amber-900/50 text-amber-100 text-xl rounded-none focus:ring-2 focus:ring-amber-600 focus:border-amber-500 block pl-14 pr-20 p-6 shadow-inner transition-all placeholder-amber-900/50 font-serif"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputText.trim()}
              className="absolute right-3 bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white rounded-none px-6 py-4 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_25px_rgba(245,158,11,0.6)] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <i className="fa-solid fa-paper-plane text-xl"></i>
            </button>
          </div>
          <div className="text-center mt-4 text-xs text-amber-800 tracking-[0.2em] uppercase font-bold">
            Mastery Level AI System • Verify Critical Data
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