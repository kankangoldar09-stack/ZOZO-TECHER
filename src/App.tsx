import React, { useState, useEffect, useRef } from 'react';
import { SubjectType, AngerSetting, ChatMessage } from './types';
import { VoiceOrb } from './components/VoiceOrb';
import { teacherVoice, createSpeechRecognizer, GeminiVoiceName } from './utils/audio';
import {
  Mic,
  Phone,
  X,
  Plus,
  SlidersHorizontal,
  Send,
  Volume2,
  VolumeX,
  Flame,
  Sparkles,
  RotateCcw,
  AudioWaveform,
  Check
} from 'lucide-react';

export default function App() {
  // Call & Voice States
  const [isInCall, setIsInCall] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  
  // Gemini AI Studio Voice Selection & Speed
  const [geminiVoice, setGeminiVoice] = useState<GeminiVoiceName>('Fenrir');
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0); // Natural teacher speech pace (1.0x)

  // Teacher Persona Settings
  const [selectedSubject, setSelectedSubject] = useState<SubjectType>('all');
  const [angerSetting, setAngerSetting] = useState<AngerSetting>('strict');
  const [teacherMood, setTeacherMood] = useState<'teaching' | 'strict' | 'furious' | 'proud' | 'motivational'>('strict');
  const [angerLevel, setAngerLevel] = useState<number>(50);

  // Input & Status
  const [inputText, setInputText] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [interimSpeech, setInterimSpeech] = useState<string>('');

  // Drawers
  const [showMenuDrawer, setShowMenuDrawer] = useState<boolean>(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState<boolean>(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState<boolean>(false);

  // Conversation Log
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'teacher',
      text: "नमस्ते! मैं ZoZo Sir हूँ। मुझे जीत (Jeet) ने तैयार किया है। गणित, अंग्रेज़ी और हिन्दी व्याकरण में कोई भी डाउट हो तो बेझिझक पूछो या कॉल बटन दबाकर बात करो!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      angerLevel: 45,
      mood: 'strict',
    },
  ]);

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize Speech Recognizer
  useEffect(() => {
    const recognizer = createSpeechRecognizer(
      (transcript, isFinal) => {
        if (isFinal) {
          setInterimSpeech('');
          handleSendQuery(transcript);
        } else {
          setInterimSpeech(transcript);
        }
      },
      (err) => {
        console.warn('Speech recognition notice:', err);
        setIsListening(false);
      },
      () => {
        // Recognition ended
        if (isInCall) {
          if (!teacherVoice.isSpeaking()) {
            try {
              recognizer?.start();
              setIsListening(true);
            } catch {
              setIsListening(false);
            }
          } else {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      }
    );

    recognitionRef.current = recognizer;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      teacherVoice.stop();
    };
  }, [isInCall, geminiVoice]);

  // Scroll transcript when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showMenuDrawer]);

  const startListeningSafely = () => {
    if (!recognitionRef.current) {
      setStatusMessage('Microphone ready. Type or speak your doubt.');
      return;
    }
    try {
      recognitionRef.current.start();
      setIsListening(true);
      setStatusMessage('Listening to your voice...');
    } catch (e) {
      console.warn('Speech recognition already active or error:', e);
      setIsListening(true);
    }
  };

  // Start / Toggle Call
  const handleToggleCall = () => {
    if (isInCall) {
      // End Call
      teacherVoice.stop();
      setIsInCall(false);
      setIsListening(false);
      setIsSpeaking(false);
      setStatusMessage('');
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      teacherVoice.playAlertSound(false);
    } else {
      // Start Call
      setIsInCall(true);
      teacherVoice.playBellSound();
      setStatusMessage('Voice Call Connect Ho Raha Hai...');

      const greeting =
        "हाँ बोलो! मैं ZoZo Sir सुन रहा हूँ। गणित, अंग्रेज़ी या हिन्दी में क्या डाउट है, अभी पूछो!";
      
      setIsSpeaking(true);
      teacherVoice.speak(greeting, {
        voice: geminiVoice,
        rate: speechSpeed,
        onStart: () => {
          setIsSpeaking(true);
          setIsListening(false);
          setStatusMessage('ZoZo Sir bol rahe hain...');
        },
        onEnd: () => {
          setIsSpeaking(false);
          startListeningSafely();
        },
        onError: () => {
          setIsSpeaking(false);
          startListeningSafely();
        },
      });
    }
  };

  // Toggle single Mic button press
  const handleToggleMic = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      setStatusMessage('');
    } else {
      teacherVoice.stop();
      setIsSpeaking(false);
      startListeningSafely();
    }
  };

  // Main Query Sender (Voice or Text)
  const handleSendQuery = async (queryText: string) => {
    const text = queryText.trim();
    if (!text || isLoading) return;

    setInputText('');
    setInterimSpeech('');
    setIsListening(false);
    setIsLoading(true);
    setStatusMessage('ZoZo Sir aapka doubt evaluate kar rahe hain...');
    teacherVoice.playChalkSound();

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const historyPayload = messages.slice(-4).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          subject: selectedSubject,
          angerSetting: angerSetting,
          voice: geminiVoice,
        }),
      });

      const data = await res.json();
      const reply = data.speechText || "Concept ko dhyan se samjho aur roz practice karo!";

      const teacherMsg: ChatMessage = {
        id: `teacher-${Date.now()}`,
        role: 'teacher',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        angerLevel: data.angerLevel || 50,
        mood: data.mood || 'strict',
        subject: data.subject || selectedSubject,
      };

      setMessages((prev) => [...prev, teacherMsg]);
      setAngerLevel(data.angerLevel || 50);
      setTeacherMood(data.mood || 'strict');

      if (!isMuted) {
        setIsSpeaking(true);
        setStatusMessage('ZoZo Sir bol rahe hain...');
        teacherVoice.speakWithPreloadedAudio(
          reply,
          data.audioBase64,
          data.sampleRate || 24000,
          {
            voice: geminiVoice,
            rate: speechSpeed,
            onStart: () => {
              setIsSpeaking(true);
              setIsListening(false);
            },
            onEnd: () => {
              setIsSpeaking(false);
              if (isInCall) {
                setStatusMessage('Aapki aawaz sun rahe hain...');
                startListeningSafely();
              } else {
                setStatusMessage('');
              }
            },
            onError: () => {
              setIsSpeaking(false);
              if (isInCall) {
                startListeningSafely();
              }
            },
          }
        );
      } else {
        setStatusMessage('');
      }
    } catch (err) {
      console.error('Chat error:', err);
      setStatusMessage('Network connection error. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const previewVoice = (voiceName: GeminiVoiceName) => {
    teacherVoice.speak("Dhyan se suno! Main ZoZo Sir hoon. Chalkboard par concentrate karo.", {
      voice: voiceName,
      rate: speechSpeed,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="relative min-h-screen w-full bg-white text-stone-900 flex flex-col justify-between select-none overflow-hidden font-sans">
      {/* Top Navigation Bar - Exact Minimalist Look from User Design */}
      <header className="relative z-30 w-full px-6 pt-5 pb-2 flex items-center justify-between">
        {/* Left: 2-line minimalist menu button */}
        <button
          id="top-menu-button"
          onClick={() => setShowMenuDrawer(true)}
          className="w-10 h-10 rounded-full flex flex-col items-center justify-center gap-1.5 text-stone-800 hover:bg-stone-100 active:scale-95 transition-all"
          title="Classroom Dialogue History"
        >
          <div className="w-5 h-[2px] bg-stone-800 rounded-full" />
          <div className="w-5 h-[2px] bg-stone-800 rounded-full" />
        </button>

        {/* Center: ZoZo Sir & Creator Jeet Indicator */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100/90 border border-stone-200 text-xs font-semibold text-stone-700 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse flex-shrink-0" />
          <span className="truncate max-w-[140px] sm:max-w-none">
            {selectedSubject === 'maths'
              ? 'Mathematics (गणित)'
              : selectedSubject === 'english'
              ? 'English Course'
              : selectedSubject === 'hindi'
              ? 'Hindi Vyakaran'
              : 'ZoZo Sir'}
          </span>
          <span className="text-[10px] text-stone-600 bg-stone-200/80 px-1.5 py-0.5 rounded font-medium border border-stone-300">
            by Jeet
          </span>
        </div>

        {/* Right: Tuner / Sliders Settings Icon */}
        <button
          id="top-settings-button"
          onClick={() => setShowSettingsDrawer(true)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-stone-800 hover:bg-stone-100 active:scale-95 transition-all"
          title="ZoZo Sir & Voice Settings"
        >
          <SlidersHorizontal className="w-5 h-5 text-stone-800" />
        </button>
      </header>

      {/* Main Center Area: The Fluid Misty Blue Voice Orb */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-4 my-auto">
        <div
          onClick={handleToggleCall}
          className="cursor-pointer group flex flex-col items-center justify-center transition-transform active:scale-98"
          title={isInCall ? 'In Call • Tap to End Call' : 'Tap to Start Voice Call'}
        >
          <VoiceOrb
            isSpeaking={isSpeaking}
            isListening={isListening}
            isLoading={isLoading}
            mood={teacherMood}
            angerLevel={angerLevel}
          />
        </div>

        {/* Live Spoken Transcript / Status Feedback */}
        <div className="h-10 mt-6 flex items-center justify-center text-center px-6">
          {interimSpeech ? (
            <p className="text-sm font-medium text-blue-600 animate-pulse line-clamp-1">
              "{interimSpeech}..."
            </p>
          ) : statusMessage ? (
            <p className="text-xs sm:text-sm font-medium text-stone-500 tracking-wide flex items-center gap-2">
              {isLoading && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />}
              <span>{statusMessage}</span>
            </p>
          ) : isInCall ? (
            <p className="text-xs text-stone-400 font-medium tracking-wide flex items-center gap-1.5">
              <AudioWaveform className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>Call active • ZoZo Sir se baat karein</span>
            </p>
          ) : (
            <p className="text-xs text-stone-400 font-medium">
              Orb ya call button dabakar ZoZo Sir se padhai shuru karein
            </p>
          )}
        </div>
      </main>

      {/* Bottom Bar - Exact Minimalist Pill from User Design */}
      <footer className="relative z-30 w-full px-5 pb-8 pt-2">
        <div className="max-w-md mx-auto flex items-center gap-3">
          {/* Elongated Rounded Pill: + Button and Input Field */}
          <div className="flex-1 h-13 px-4 rounded-full bg-stone-100/90 border border-stone-200/80 flex items-center gap-2.5 shadow-sm hover:border-stone-300 transition-all focus-within:border-stone-400 focus-within:bg-white">
            {/* + Plus Icon */}
            <button
              id="plus-prompts-btn"
              onClick={() => setShowQuickPrompts(!showQuickPrompts)}
              className="p-1 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 active:scale-90 transition-all flex-shrink-0"
              title="Quick Doubt Topics"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Input Field / Placeholder */}
            <input
              id="voice-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSendQuery(inputText);
                }
              }}
              placeholder="ZoZo Sir se pucho (Maths, English, Hindi)..."
              className="w-full bg-transparent text-sm text-stone-800 placeholder-stone-400 outline-none font-medium"
            />

            {/* Send Arrow if text is typed */}
            {inputText.trim() && (
              <button
                onClick={() => handleSendQuery(inputText)}
                className="p-1.5 rounded-full bg-stone-900 text-white hover:bg-stone-800 active:scale-95 transition-all flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Circular Microphone Button */}
          <button
            id="bottom-mic-button"
            onClick={handleToggleMic}
            className={`w-13 h-13 rounded-full flex items-center justify-center border transition-all active:scale-95 shadow-sm flex-shrink-0 ${
              isListening
                ? 'bg-blue-600 text-white border-blue-500 animate-pulse shadow-blue-200'
                : 'bg-stone-100 text-stone-800 border-stone-200/80 hover:bg-stone-200/70'
            }`}
            title={isListening ? 'Listening... Tap to stop' : 'Tap to speak'}
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Black Circular Call Button */}
          <button
            id="bottom-call-button"
            onClick={handleToggleCall}
            className={`w-13 h-13 rounded-full flex items-center justify-center text-white transition-all active:scale-95 shadow-md flex-shrink-0 ${
              isInCall
                ? 'bg-red-600 hover:bg-red-700 shadow-red-200'
                : 'bg-stone-950 hover:bg-stone-850'
            }`}
            title={isInCall ? 'End Call' : 'Start Voice Call with ZoZo Sir'}
          >
            {isInCall ? (
              <X className="w-6 h-6 stroke-[2.5]" />
            ) : (
              <Phone className="w-5 h-5 fill-current" />
            )}
          </button>
        </div>
      </footer>

      {/* Quick Prompts Popup (When + is clicked) */}
      {showQuickPrompts && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-40">
          <div className="bg-white/95 backdrop-blur-md border border-stone-200 rounded-3xl p-4 shadow-xl space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Quick Doubt Starters
              </span>
              <button
                onClick={() => setShowQuickPrompts(false)}
                className="text-stone-400 hover:text-stone-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid gap-1.5">
              {[
                'द्विघात समीकरण (Quadratic Formula) का सूत्र समझाइए',
                'Active vs Passive Voice के मुख्य नियम बताएं',
                'स्वर संधि के 5 भेद उदाहरण सहित समझाएं',
                'Padhai me aalas door karne ke liye Sahi Baat gyaan do',
                'Aap kaun hain aur aapko kisne banaya hai?',
              ].map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setShowQuickPrompts(false);
                    handleSendQuery(prompt);
                  }}
                  className="text-left text-xs font-medium text-stone-700 hover:text-stone-950 p-2 rounded-xl hover:bg-stone-100 transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Left Drawer: Conversation History & Spoken Transcript */}
      {showMenuDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex">
          <div className="w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col p-5 space-y-4 animate-in slide-in-from-left duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">Classroom Dialogue</h3>
                <p className="text-xs text-stone-500">Live notes with ZoZo Sir • Created by Jeet</p>
              </div>
              <button
                onClick={() => setShowMenuDrawer(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Transcript Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="text-[10px] font-medium text-stone-400 mb-0.5">
                    {msg.role === 'user' ? 'You' : 'ZoZo Sir'} • {msg.timestamp}
                  </div>
                  <div
                    className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[90%] ${
                      msg.role === 'user'
                        ? 'bg-stone-900 text-white rounded-tr-none'
                        : 'bg-stone-100 text-stone-800 border border-stone-200/80 rounded-tl-none'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'teacher' && (
                      <button
                        onClick={() => teacherVoice.speak(msg.text, { voice: geminiVoice, rate: speechSpeed })}
                        className="mt-2 text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Dubara Suno ({speechSpeed}x Speed)</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Reset History */}
            <button
              onClick={() => {
                setMessages([
                  {
                    id: `welcome-${Date.now()}`,
                    role: 'teacher',
                    text: "नमस्ते! नया सत्र शुरू हो गया है। आज क्या डाउट है?",
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ]);
              }}
              className="w-full py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Session Log</span>
            </button>
          </div>

          <div className="flex-1" onClick={() => setShowMenuDrawer(false)} />
        </div>
      )}

      {/* Right Drawer: Settings & Voice Selection */}
      {showSettingsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="flex-1" onClick={() => setShowSettingsDrawer(false)} />
          <div className="w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col p-5 space-y-4 overflow-y-auto animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">ZoZo Sir & Voice Settings</h3>
                <p className="text-xs text-stone-500">Teacher Voice & Strictness • Created by Jeet</p>
              </div>
              <button
                onClick={() => setShowSettingsDrawer(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Teacher Voice Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <AudioWaveform className="w-3.5 h-3.5 text-blue-600" />
                  <span>Teacher Voice Engine:</span>
                </span>
                <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono">
                  HD Voice
                </span>
              </label>
              
              <div className="space-y-1.5">
                {[
                  {
                    id: 'Fenrir',
                    name: 'Fenrir (Recommended)',
                    desc: 'Deep, commanding & authoritative teacher tone',
                  },
                  {
                    id: 'Puck',
                    name: 'Puck',
                    desc: 'High energy, sharp discipline & rapid feedback',
                  },
                  {
                    id: 'Charon',
                    name: 'Charon',
                    desc: 'Resonant, serious masterji baritone',
                  },
                  {
                    id: 'Zephyr',
                    name: 'Zephyr',
                    desc: 'Crisp, modern clarity & articulate pronunciation',
                  },
                  {
                    id: 'Kore',
                    name: 'Kore',
                    desc: 'Bright, polished & articulate voice',
                  },
                ].map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setGeminiVoice(v.id as GeminiVoiceName)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      geminiVoice === v.id
                        ? 'bg-blue-50 border-blue-500 text-blue-900'
                        : 'bg-stone-50 border-stone-200 text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold flex items-center gap-1">
                        <span>{v.name}</span>
                        {geminiVoice === v.id && <Check className="w-3 h-3 text-blue-600 stroke-[3]" />}
                      </div>
                      <div className="text-[11px] text-stone-500">{v.desc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        previewVoice(v.id as GeminiVoiceName);
                      }}
                      className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600 hover:text-blue-600 hover:border-blue-300 active:scale-95 text-[11px] flex items-center gap-1 flex-shrink-0"
                      title="Test this voice"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Test</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Speech Speed / Tez Boli Controls */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center justify-between">
                <span>Boli Ki Raftaar (Speech Speed):</span>
                <span className="text-[10px] bg-blue-50 text-blue-700 font-mono px-1.5 py-0.5 rounded border border-blue-200">
                  {speechSpeed}x Speed
                </span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { rate: 1.0, label: 'Natural (1.0x)', desc: 'Recommended' },
                  { rate: 1.15, label: 'Brisk (1.15x)', desc: 'Active' },
                  { rate: 1.3, label: 'Fast (1.3x)', desc: 'Tez' },
                ].map((s) => (
                  <button
                    key={s.rate}
                    onClick={() => {
                      setSpeechSpeed(s.rate);
                      teacherVoice.speak("Suno dhyan se! Fundamental concept hamesha yaad rakho.", {
                        voice: geminiVoice,
                        rate: s.rate,
                        onStart: () => setIsSpeaking(true),
                        onEnd: () => setIsSpeaking(false),
                        onError: () => setIsSpeaking(false),
                      });
                    }}
                    className={`p-2 rounded-xl text-center border transition-all ${
                      speechSpeed === s.rate
                        ? 'bg-blue-600 border-blue-600 text-white font-bold shadow-xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{s.label}</div>
                    <div className={`text-[10px] ${speechSpeed === s.rate ? 'text-blue-100' : 'text-stone-400'}`}>
                      {s.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                Subject Focus:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'all', label: 'All Subjects' },
                  { id: 'maths', label: 'Mathematics (गणित)' },
                  { id: 'english', label: 'English Course' },
                  { id: 'hindi', label: 'Hindi Vyakaran' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSubject(s.id as SubjectType)}
                    className={`p-2.5 rounded-xl text-xs font-bold border text-left transition-all ${
                      selectedSubject === s.id
                        ? 'bg-stone-900 border-stone-900 text-white'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Strictness Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-red-500" />
                <span>Teacher Strictness:</span>
              </label>
              <div className="space-y-1.5">
                {[
                  { id: 'normal', label: 'Disciplined (Normal Teacher)', desc: 'Polite, firm corrections' },
                  { id: 'strict', label: 'Strict Masterji (Recommended)', desc: 'Authoritative, sharp scoldings' },
                  { id: 'savage', label: 'Extra Savage Mode 🔥', desc: 'Zero excuses, maximum reality checks' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setAngerSetting(mode.id as AngerSetting)}
                    className={`w-full p-2.5 rounded-xl text-left border transition-all ${
                      angerSetting === mode.id
                        ? 'bg-stone-900 border-stone-900 text-white'
                        : 'bg-stone-50 border-stone-200 text-stone-800 hover:bg-stone-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{mode.label}</div>
                    <div className={`text-[11px] ${angerSetting === mode.id ? 'text-stone-300' : 'text-stone-500'}`}>
                      {mode.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Creator Credit Info Card */}
            <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-center space-y-1">
              <div className="text-xs font-bold text-stone-800">ZoZo Sir</div>
              <div className="text-[11px] text-stone-500">Created by <span className="font-semibold text-stone-700">Jeet</span></div>
            </div>

            {/* Audio Mute Toggle */}
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-stone-700">Tutor Voice Audio</span>
              <button
                onClick={() => {
                  if (isMuted) {
                    setIsMuted(false);
                    teacherVoice.playBellSound();
                  } else {
                    teacherVoice.stop();
                    setIsMuted(true);
                    setIsSpeaking(false);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                  isMuted
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-green-50 border-green-200 text-green-700'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? 'Muted' : 'Voice Enabled'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
