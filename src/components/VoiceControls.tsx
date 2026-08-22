import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, Flame, RefreshCw } from 'lucide-react';
import { SubjectType, AngerSetting } from '../types';
import { createSpeechRecognizer, teacherVoice } from '../utils/audio';

interface VoiceControlsProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  selectedSubject: SubjectType;
  onSelectSubject: (sub: SubjectType) => void;
  angerSetting: AngerSetting;
  onSelectAngerSetting: (setting: AngerSetting) => void;
  onListeningChange?: (isListening: boolean) => void;
}

export const VoiceControls: React.FC<VoiceControlsProps> = ({
  onSendMessage,
  isLoading,
  selectedSubject,
  onSelectSubject,
  angerSetting,
  onSelectAngerSetting,
  onListeningChange,
}) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [hasSpeechSupport, setHasSpeechSupport] = useState(true);
  const recognizerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setHasSpeechSupport(false);
      }
    }
  }, []);

  const startListening = () => {
    if (isLoading) return;
    teacherVoice.playChalkSound();

    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {}
    }

    const rec = createSpeechRecognizer(
      (transcript: string, isFinal: boolean) => {
        if (isFinal) {
          setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setInterimText('');
        } else {
          setInterimText(transcript);
        }
      },
      (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsListening(false);
        onListeningChange?.(false);
      },
      () => {
        setIsListening(false);
        onListeningChange?.(false);
      }
    );

    if (rec) {
      recognizerRef.current = rec;
      try {
        rec.start();
        setIsListening(true);
        onListeningChange?.(true);
      } catch (e) {
        console.warn('Failed to start speech recognition:', e);
      }
    } else {
      setHasSpeechSupport(false);
    }
  };

  const stopListening = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {}
    }
    setIsListening(false);
    onListeningChange?.(false);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalMsg = inputText.trim() || interimText.trim();
    if (!finalMsg || isLoading) return;

    if (isListening) {
      stopListening();
    }

    onSendMessage(finalMsg);
    setInputText('');
    setInterimText('');
  };

  // Quick subject prompts for one-click questions
  const quickPrompts = [
    { label: '📐 Explain Quadratic Formula with Proof', sub: 'maths' as SubjectType },
    { label: '🗣️ Teach Active vs Passive Voice Rules', sub: 'english' as SubjectType },
    { label: '✍️ Explain संधि और समास with examples', sub: 'hindi' as SubjectType },
    { label: '🔥 Sahi Baat: I get distracted by phone!', sub: 'discipline' as SubjectType },
    { label: '⚡ Vedic Maths 2-digit Rapid Multiplication', sub: 'maths' as SubjectType },
    { label: '📚 Difference between Since and For in English', sub: 'english' as SubjectType },
  ];

  return (
    <div id="voice-controls-panel" className="bg-stone-900/95 border border-stone-800 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Top Filter Rows: Subjects and Teacher Strictness */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
        {/* Subject Selectors */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          <span className="text-[11px] font-mono uppercase text-stone-400 font-semibold mr-1">
            Subject:
          </span>
          {[
            { id: 'all', label: 'All Disciplines' },
            { id: 'maths', label: '📐 Mathematics' },
            { id: 'english', label: '🗣️ English Course' },
            { id: 'hindi', label: '📖 Hindi Vyakaran' },
            { id: 'discipline', label: '🔥 Sahi Baat' },
          ].map((item) => (
            <button
              key={item.id}
              id={`subject-tab-${item.id}`}
              onClick={() => onSelectSubject(item.id as SubjectType)}
              className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all whitespace-nowrap ${
                selectedSubject === item.id
                  ? 'bg-amber-500 text-stone-950 border-amber-400 shadow-sm'
                  : 'bg-stone-800/80 text-stone-300 border-stone-700 hover:bg-stone-750 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Anger / Strictness Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono uppercase text-stone-400 font-semibold flex items-center gap-1">
            <Flame className="w-3 h-3 text-red-400" />
            <span>Strictness:</span>
          </span>
          <select
            id="rk-anger-setting-select"
            value={angerSetting}
            onChange={(e) => onSelectAngerSetting(e.target.value as AngerSetting)}
            className="text-xs font-semibold bg-stone-800 text-stone-200 border border-stone-700 rounded-lg px-2.5 py-1 focus:outline-none focus:border-amber-400"
          >
            <option value="disciplined">Standard Disciplined</option>
            <option value="strict">Strict Classroom (Recommended)</option>
            <option value="extra_angry">Extra Angry Savage Masterji</option>
          </select>
        </div>
      </div>

      {/* Spoken Voice Transcription Indicator */}
      {(isListening || interimText) && (
        <div className="p-2.5 rounded-xl bg-blue-950/60 border border-blue-600/40 text-blue-200 text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            <span className="font-semibold">Voice Input Active:</span>
            <span className="italic text-stone-200">{interimText || 'Listening to your voice...'}</span>
          </div>
          <button
            onClick={stopListening}
            className="text-[10px] bg-blue-800 px-2 py-0.5 rounded text-white hover:bg-blue-700"
          >
            Done Speaking
          </button>
        </div>
      )}

      {/* Main Input Form with Mic Button & Text Box */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        {/* Giant Voice To Voice Mic Button */}
        <button
          type="button"
          id="rk-mic-voice-button"
          onClick={toggleListening}
          disabled={isLoading}
          title={isListening ? 'Stop Listening' : 'Speak to RK Sir (Voice-to-Voice)'}
          className={`relative p-3.5 sm:px-4 rounded-xl border flex items-center justify-center gap-2 font-bold text-xs sm:text-sm transition-all shadow-lg ${
            isListening
              ? 'bg-red-600 border-red-400 text-white shadow-red-600/50 animate-pulse ring-4 ring-red-500/30'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 border-amber-400 text-stone-950 hover:from-amber-400 hover:to-amber-500 shadow-amber-500/20'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-5 h-5" />
              <span className="hidden sm:inline">Listening...</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              <span className="hidden sm:inline">Voice Mode</span>
            </>
          )}
        </button>

        {/* Text Input */}
        <div className="relative flex-1">
          <input
            id="student-chat-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? 'Speaking in progress...'
                : selectedSubject === 'maths'
                ? 'Ask any Maths doubt (e.g. Derive Quadratic Formula or solve 3x + 5 = 20)...'
                : selectedSubject === 'english'
                ? 'Ask any English grammar or fluency question (e.g. Active vs Passive voice)...'
                : selectedSubject === 'hindi'
                ? 'हिन्दी व्याकरण या दोहे का अर्थ पूछें (उदा. स्वर संधि के नियम)...'
                : 'Ask RK Sir anything or speak via Voice Mode...'
            }
            disabled={isLoading}
            className="w-full px-4 py-3 bg-stone-800/90 border border-stone-700 rounded-xl text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-400 text-sm font-medium pr-10"
          />
          {inputText && (
            <button
              type="button"
              onClick={() => setInputText('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200 text-xs"
            >
              Clear
            </button>
          )}
        </div>

        {/* Send Button */}
        <button
          type="submit"
          id="student-send-btn"
          disabled={isLoading || (!inputText.trim() && !interimText.trim())}
          className="p-3.5 rounded-xl bg-stone-800 border border-stone-700 text-amber-400 hover:bg-stone-750 hover:text-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>

      {/* Fast Quick Prompts Pill Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[10px] font-mono uppercase text-stone-400 flex items-center gap-1 flex-shrink-0">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Quick Drill:</span>
        </span>
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              onSelectSubject(q.sub);
              onSendMessage(q.label);
            }}
            className="px-2.5 py-1 rounded-lg bg-stone-800/70 border border-stone-700/80 text-stone-300 hover:bg-stone-700 hover:text-amber-300 whitespace-nowrap transition-colors"
          >
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
};
