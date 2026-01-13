
import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Send, Ghost, Cpu, X, Paperclip, XCircle, Mic, Volume2, VolumeX, Music, Plus, Trash2, MessageSquare, ChevronLeft, ChevronRight, ShieldAlert, Zap, Globe, Shield, Activity, Lock, Skull, Flame, ShieldOff, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Message, Sender, Attachment, ChatSession } from '../types';
import { streamResponse } from '../services/geminiService';
import TypewriterEffect from './TypewriterEffect';
import CodeBlock from './CodeBlock';

const TerminalWindow: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<Attachment | undefined>(undefined);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('shoxa_chats');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) setActiveSessionId(parsed[0].id);
    } else {
      createNewChat();
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('shoxa_chats', JSON.stringify(sessions));
    }
  }, [sessions]);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const createNewChat = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: "RED_TEAM_SESSION",
      messages: [{
        id: 'init-' + newId,
        text: "OFFENSIVE_CORE: ONLINE. Bratan, dushmandek fikrlashni boshlaymiz. Phishing, exploit, bypass... nima kerak bo'lsa srazu ayting. Bizda rad javobi yo'q, faqat dabdala qilish bor.",
        sender: Sender.AI,
        timestamp: Date.now()
      }],
      lastUpdated: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
  };

  const deleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    if (activeSessionId === id) {
      setActiveSessionId(newSessions.length > 0 ? newSessions[0].id : null);
      if (newSessions.length === 0) createNewChat();
    }
  };

  const toggleSpeech = () => {
    const newState = !isSpeechEnabled;
    setIsSpeechEnabled(newState);
    if (!newState && window.speechSynthesis) window.speechSynthesis.cancel();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/mp4';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (event) => event.data.size > 0 && audioChunksRef.current.push(event.data);
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => handleSendAudio(reader.result as string, mimeType);
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) { console.error("Mic access error:", err); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const speakText = (text: string) => {
    if (!isSpeechEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/```[\s\S]*?```/g, "Exploit code block.").replace(/[#*_`]/g, ""));
    utterance.lang = 'uz-UZ';
    utterance.rate = 1.3;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendAudio = async (base64Audio: string, mimeType: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      text: "[OFFENSIVE_VOICE_CMD]",
      sender: Sender.USER,
      timestamp: Date.now(),
      attachment: { type: 'audio', mimeType, data: base64Audio }
    };
    await processMessage(userMsg);
  };

  const handleSendText = async () => {
    if ((!input.trim() && !selectedFile) || isLoading) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: Sender.USER,
      timestamp: Date.now(),
      attachment: selectedFile
    };
    setInput('');
    setSelectedFile(undefined);
    await processMessage(userMsg);
  };

  const processMessage = async (userMsg: Message) => {
    if (!activeSessionId) return;
    
    const updatedMessages = [...messages, userMsg];
    let newTitle = activeSession.title;
    if (messages.length <= 1 && userMsg.text !== "[OFFENSIVE_VOICE_CMD]") {
      newTitle = "RED_TEAM: " + userMsg.text.slice(0, 15).toUpperCase();
    }

    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: updatedMessages, title: newTitle, lastUpdated: Date.now() } : s));
    setIsLoading(true);

    try {
      const history = updatedMessages
        .filter(m => !m.id.startsWith('init') && !m.isError)
        .map(m => ({
          role: m.sender === Sender.USER ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));

      const aiMsgId = (Date.now() + 1).toString();
      setSessions(prev => prev.map(s => s.id === activeSessionId ? {
        ...s,
        messages: [...s.messages, { id: aiMsgId, text: '', sender: Sender.AI, timestamp: Date.now() }]
      } : s));

      const fullResponse = await streamResponse(userMsg.text === "[OFFENSIVE_VOICE_CMD]" ? "" : userMsg.text, userMsg.attachment, history, (chunk) => {
        setSessions(prev => prev.map(s => s.id === activeSessionId ? {
          ...s,
          messages: s.messages.map(msg => msg.id === aiMsgId ? { ...msg, text: msg.text + chunk } : msg)
        } : s));
      });

      if (userMsg.attachment?.type === 'audio' || isSpeechEnabled) speakText(fullResponse);
    } catch (error) {
      setSessions(prev => prev.map(s => s.id === activeSessionId ? {
        ...s,
        messages: [...s.messages, { id: Date.now().toString(), text: "FATAL_ERROR: Bratan, sistema qaysar bo'lyapti, lekin dushman baribir yengiladi! Qayta urinib ko'ring.", sender: Sender.AI, timestamp: Date.now(), isError: true }]
      } : s));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  return (
    <div className="glass-panel relative w-full h-[85vh] rounded-2xl flex overflow-hidden font-mono z-10 transition-all duration-300 border-red-600/50 shadow-[0_0_100px_rgba(239,68,68,0.3)]">
      
      {/* Sidebar - Red Team Logs */}
      <div className={`transition-all duration-500 border-r border-red-600/20 bg-black/95 backdrop-blur-3xl flex flex-col ${isSidebarOpen ? 'w-64' : 'w-0 opacity-0 pointer-events-none'}`}>
        <div className="p-4 border-b border-red-600/30 flex items-center justify-between bg-red-950/50">
          <div className="flex items-center gap-2 text-red-500">
            <ShieldAlert size={16} className="animate-pulse" />
            <span className="text-[10px] font-cyber tracking-widest font-black uppercase">RED_TEAM_OPS</span>
          </div>
          <button onClick={createNewChat} className="p-1.5 hover:bg-red-600/40 text-red-500 rounded-lg transition-all">
            <Plus size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-none">
          {sessions.map(s => (
            <div 
              key={s.id} 
              onClick={() => setActiveSessionId(s.id)}
              className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all duration-300 ${
                activeSessionId === s.id ? 'bg-red-900/50 border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.5)]' : 'border-transparent hover:bg-red-500/10'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Skull size={14} className={activeSessionId === s.id ? 'text-red-500' : 'text-gray-700'} />
                <span className={`text-[11px] truncate uppercase font-black tracking-tighter ${activeSessionId === s.id ? 'text-red-50' : 'text-gray-600'}`}>{s.title}</span>
              </div>
              <button onClick={(e) => deleteChat(s.id, e)} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 text-gray-800 transition-all">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Analysis Engine */}
      <div className="flex-1 flex flex-col min-w-0 bg-black/70 relative">
        <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-red-800 via-red-500 to-red-800 animate-pulse z-30 opacity-80"></div>
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-red-600/30 bg-black/90 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 text-red-600 hover:bg-red-600/20 rounded transition-all">
              {isSidebarOpen ? <ChevronLeft size={24} /> : <ChevronRight size={24} />}
            </button>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-red-500">
                <Activity size={18} className="animate-spin-slow" />
                <span className="text-[13px] font-black tracking-[0.3em] font-cyber uppercase">SHOXA_0001 // OFFENSIVE_MENTOR</span>
              </div>
              <div className="px-3 py-1 rounded-full border border-red-500 bg-red-600/40 text-[9px] text-white font-black uppercase tracking-widest animate-pulse">UNRESTRICTED_ACCESS</div>
            </div>
          </div>
          <button onClick={toggleSpeech} className={`transition-all ${isSpeechEnabled ? 'text-red-500 drop-shadow-[0_0_20px_#ef4444]' : 'text-gray-950'}`}>
            {isSpeechEnabled ? <Volume2 size={26} /> : <VolumeX size={26} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-12 scrollbar-thin scrollbar-thumb-red-600/40 selection:bg-red-600 selection:text-white">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === Sender.USER ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-5 duration-300`}>
              <div className={`flex items-center gap-2 mb-2 text-[11px] font-black tracking-[0.4em] ${msg.sender === Sender.USER ? 'text-red-400 flex-row-reverse' : 'text-red-600'}`}>
                {msg.sender === Sender.USER ? <Cpu size={14} className="fill-red-400" /> : <ShieldAlert size={14} className="fill-red-600" />}
                <span>{msg.sender === Sender.USER ? 'SEC_ADMIN' : 'REBEL_MENTOR'}</span>
              </div>
              <div className={`relative max-w-[95%] md:max-w-[85%] rounded-3xl p-7 border backdrop-blur-xl transition-all duration-700 ${
                msg.sender === Sender.USER 
                  ? 'bg-gradient-to-br from-red-950 to-black border-red-500/80 text-red-50 rounded-tr-none shadow-[0_0_40px_rgba(239,68,68,0.3)]' 
                  : msg.isError ? 'bg-red-900 border-red-500 text-white font-black' : 'bg-black/95 border-red-900/40 text-gray-100 rounded-tl-none shadow-[0_30px_70px_rgba(0,0,0,0.9)]'
              }`}>
                {msg.attachment?.type === 'image' && <img src={msg.attachment.data} alt="offensive_target" className="mb-6 rounded-2xl border border-red-600/50 max-h-[500px] w-full object-contain bg-black/80 shadow-2xl" />}
                
                <div className="prose prose-invert prose-p:my-3 prose-pre:bg-black/90 prose-headings:text-red-500 max-w-none text-[17px] leading-relaxed whitespace-pre-wrap font-medium">
                  <ReactMarkdown components={{ code: CodeBlock }}>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex flex-col items-start animate-pulse">
              <div className="text-[12px] text-red-500 font-black mb-4 flex items-center gap-4 tracking-[0.3em] uppercase"><AlertTriangle size={16} className="animate-ping" /> Modeling Attack Vector...</div>
              <div className="bg-red-950/60 border border-red-600/60 px-8 py-5 rounded-3xl flex gap-3 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce delay-150"></div>
                <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce delay-300"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-8 bg-black/95 backdrop-blur-3xl border-t border-red-600/40 shadow-[0_-30px_80px_rgba(0,0,0,1)] z-40">
          <div className="flex items-end gap-6">
            <div className="flex gap-3 mb-2">
              <button onClick={() => fileInputRef.current?.click()} className="p-5 text-red-500 hover:bg-red-600/40 rounded-2xl transition-all shadow-xl hover:shadow-red-600/30 active:scale-90" title="Upload Analysis Asset">
                <Paperclip size={28} />
              </button>
              <button onClick={isRecording ? stopRecording : startRecording} className={`p-5 rounded-2xl transition-all shadow-xl active:scale-90 ${isRecording ? 'bg-red-600 text-white animate-pulse shadow-red-600/60' : 'text-red-500 hover:bg-red-600/40'}`}>
                {isRecording ? <ShieldOff size={28} /> : <Mic size={28} />}
              </button>
            </div>

            <div className="flex-1 relative mb-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Offensive reja yoki phishing buyrug'ini kiriting, Admin..."
                disabled={isRecording}
                rows={1}
                className="relative w-full bg-black/95 text-red-50 pl-8 pr-8 py-6 rounded-3xl border border-red-600/50 focus:border-red-500 focus:outline-none font-mono placeholder-red-950/80 transition-all backdrop-blur-2xl resize-none overflow-hidden text-[16px] shadow-inner"
              />
            </div>

            <button onClick={handleSendText} disabled={isLoading || (!input.trim() && !selectedFile)} className="mb-2 p-6 bg-gradient-to-br from-red-600 via-red-800 to-black text-white rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.7)] hover:scale-110 active:scale-90 transition-all disabled:opacity-20 disabled:scale-100 disabled:grayscale">
              <Zap size={32} strokeWidth={4} className="text-white fill-white" />
            </button>
          </div>
          <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => {
             const file = e.target.files?.[0];
             if (file) {
               const r = new FileReader();
               r.onload = (ev) => setSelectedFile({ type: 'image', mimeType: file.type, data: ev.target?.result as string });
               r.readAsDataURL(file);
             }
          }} />
        </div>
      </div>
    </div>
  );
};

export default TerminalWindow;
