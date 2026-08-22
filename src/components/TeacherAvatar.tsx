import React from 'react';
import { Flame, ShieldAlert, Sparkles, Volume2, VolumeX, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface TeacherAvatarProps {
  mood?: 'teaching' | 'strict' | 'furious' | 'proud' | 'motivational';
  angerLevel: number; // 0 - 100
  isSpeaking: boolean;
  isListening: boolean;
  onToggleMute?: () => void;
  isMuted?: boolean;
}

export const TeacherAvatar: React.FC<TeacherAvatarProps> = ({
  mood = 'strict',
  angerLevel = 50,
  isSpeaking,
  isListening,
  onToggleMute,
  isMuted = false,
}) => {
  // Determine avatar expression and color palette based on anger/mood
  const isFurious = angerLevel >= 75 || mood === 'furious';
  const isProud = mood === 'proud' || angerLevel < 25;
  const isHighAnger = angerLevel >= 55 && !isProud;

  const getMoodBadge = () => {
    if (isProud) {
      return {
        label: 'Rare Shabash! (Proud Masterji)',
        bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        icon: <Award className="w-3.5 h-3.5 mr-1 text-emerald-400" />,
      };
    }
    if (isFurious) {
      return {
        label: 'Ultra Furious (Savage Masterji)',
        bg: 'bg-red-500/20 text-red-300 border-red-500/50 animate-pulse',
        icon: <Flame className="w-3.5 h-3.5 mr-1 text-red-400" />,
      };
    }
    if (isHighAnger) {
      return {
        label: 'Strict Mode: High Vigilance',
        bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        icon: <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-400" />,
      };
    }
    return {
      label: 'Focus Classroom Mode',
      bg: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
      icon: <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-400" />,
    };
  };

  const badge = getMoodBadge();

  return (
    <div id="rk-teacher-avatar-card" className="relative flex flex-col items-center justify-center p-4 bg-stone-900/90 rounded-2xl border border-stone-700 shadow-xl overflow-hidden">
      {/* Background mood glow */}
      <div
        className={`absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
          isProud
            ? 'bg-emerald-600/30'
            : isFurious
            ? 'bg-red-600/35'
            : isHighAnger
            ? 'bg-amber-600/25'
            : 'bg-indigo-600/20'
        }`}
      />

      {/* Top Header Row with Mood Badge & Mute Toggle */}
      <div className="w-full flex items-center justify-between z-10 mb-3">
        <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.bg}`}>
          {badge.icon}
          <span>{badge.label}</span>
        </div>

        {onToggleMute && (
          <button
            id="rk-mute-toggle-btn"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute Teacher Voice' : 'Mute Teacher Voice'}
            className={`p-1.5 rounded-lg border transition-all ${
              isMuted
                ? 'bg-red-950/60 border-red-700/50 text-red-300 hover:bg-red-900/80'
                : 'bg-stone-800 border-stone-600 text-stone-300 hover:bg-stone-700'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        )}
      </div>

      {/* Visual Avatar Representation */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 my-1 flex items-center justify-center">
        {/* Animated aura ring */}
        {isSpeaking && (
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.7, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            className={`absolute inset-0 rounded-full border-2 ${
              isFurious ? 'border-red-500' : 'border-amber-400'
            }`}
          />
        )}

        {/* Avatar Box */}
        <div
          className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-3 flex flex-col items-center justify-center shadow-lg transition-all duration-300 overflow-hidden ${
            isProud
              ? 'bg-gradient-to-b from-stone-800 to-emerald-950 border-emerald-400'
              : isFurious
              ? 'bg-gradient-to-b from-stone-900 to-red-950 border-red-500 shadow-red-900/40'
              : 'bg-gradient-to-b from-stone-800 to-stone-950 border-amber-500/80'
          }`}
        >
          {/* Glasses & Teacher Face Graphic */}
          <div className="relative flex flex-col items-center">
            {/* Eyebrows (Dynamic angle based on anger) */}
            <div className="flex gap-4 mb-1">
              <motion.div
                animate={{ rotate: isFurious ? 22 : isHighAnger ? 15 : isProud ? -8 : 5 }}
                className={`w-4 h-1.5 rounded-full ${isFurious ? 'bg-red-400' : 'bg-stone-300'}`}
              />
              <motion.div
                animate={{ rotate: isFurious ? -22 : isHighAnger ? -15 : isProud ? 8 : -5 }}
                className={`w-4 h-1.5 rounded-full ${isFurious ? 'bg-red-400' : 'bg-stone-300'}`}
              />
            </div>

            {/* Spectacles (Classic Masterji Wire Glasses) */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-5 h-4 border-2 border-amber-300 rounded-sm bg-cyan-950/40 flex items-center justify-center">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    isProud ? 'bg-emerald-300' : isFurious ? 'bg-red-400 animate-ping' : 'bg-stone-100'
                  }`}
                />
              </div>
              <div className="w-2 h-0.5 bg-amber-300" />
              <div className="w-5 h-4 border-2 border-amber-300 rounded-sm bg-cyan-950/40 flex items-center justify-center">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${
                    isProud ? 'bg-emerald-300' : isFurious ? 'bg-red-400 animate-ping' : 'bg-stone-100'
                  }`}
                />
              </div>
            </div>

            {/* Masterji Moustache */}
            <div className="w-7 h-1.5 bg-stone-900 rounded-full border-t border-stone-600 mb-1" />

            {/* Speaking Mouth */}
            <motion.div
              animate={
                isSpeaking
                  ? { height: ['4px', '10px', '4px'], width: ['8px', '14px', '8px'] }
                  : { height: '3px', width: '10px' }
              }
              transition={{ repeat: Infinity, duration: 0.25 }}
              className={`rounded-full ${
                isProud ? 'bg-emerald-400' : isFurious ? 'bg-red-500' : 'bg-amber-400'
              }`}
            />
          </div>

          {/* Masterji Kurta / Blazer Collar at bottom */}
          <div className="absolute -bottom-2 w-16 h-6 bg-stone-900 border-t-2 border-stone-600 rounded-t-lg flex justify-center pt-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          </div>
        </div>

        {/* Teacher Pointer Stick / Chalk Icon */}
        <motion.div
          animate={
            isSpeaking
              ? { rotate: [0, -15, 10, 0], y: [0, -4, 0] }
              : { rotate: 0 }
          }
          transition={{ repeat: Infinity, duration: 1.8 }}
          className="absolute -right-2 top-2 bg-stone-800 border border-amber-400/80 px-1.5 py-0.5 rounded shadow text-[10px] font-mono font-bold text-amber-300"
        >
          ✏️ Chalk
        </motion.div>
      </div>

      {/* Teacher Title & Role */}
      <div className="text-center mt-1 z-10">
        <h3 className="text-base font-bold text-stone-100 flex items-center justify-center gap-1.5">
          <span>Prof. RK Sir</span>
          <span className="text-[10px] bg-stone-800 text-amber-400 px-1.5 py-0.5 rounded border border-stone-700 font-mono">
            HOD
          </span>
        </h3>
        <p className="text-xs text-stone-400 font-medium">
          English Course • Maths • Hindi Vyakaran
        </p>
      </div>

      {/* Real-time Audio Reactive Soundwave / Listening Indicator */}
      <div className="w-full mt-3 pt-2 border-t border-stone-800/80 z-10 flex flex-col items-center">
        {isSpeaking ? (
          <div className="flex items-center gap-1 h-5 px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/30">
            <span className="text-[11px] text-amber-400 font-semibold mr-1">RK Sir Speaking:</span>
            {[...Array(6)].map((_, i) => (
              <motion.span
                key={i}
                animate={{ height: ['4px', `${12 + (i % 3) * 6}px`, '4px'] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.35 + (i % 3) * 0.1,
                  ease: 'easeInOut',
                }}
                className={`w-1 rounded-full ${isFurious ? 'bg-red-400' : 'bg-amber-400'}`}
              />
            ))}
          </div>
        ) : isListening ? (
          <div className="flex items-center gap-1 h-5 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/30 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-blue-400 mr-1 animate-ping" />
            <span className="text-[11px] text-blue-300 font-semibold">Listening to Student...</span>
          </div>
        ) : (
          <div className="text-[11px] text-stone-400 flex items-center gap-1">
            <span>Class in session • Speak or ask anything</span>
          </div>
        )}

        {/* Strictness / Anger Gauge Bar */}
        <div className="w-full mt-2.5">
          <div className="flex justify-between text-[10px] font-semibold text-stone-400 mb-1">
            <span>Discipline Intensity</span>
            <span
              className={
                isFurious
                  ? 'text-red-400 font-bold'
                  : isHighAnger
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }
            >
              {angerLevel}% {isFurious ? '(DANGER)' : isHighAnger ? '(STRICT)' : '(NORMAL)'}
            </span>
          </div>
          <div className="w-full bg-stone-800 rounded-full h-1.5 overflow-hidden border border-stone-700/80">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isFurious
                  ? 'bg-gradient-to-r from-amber-500 to-red-600'
                  : isHighAnger
                  ? 'bg-gradient-to-r from-blue-500 to-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(Math.max(angerLevel, 10), 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
