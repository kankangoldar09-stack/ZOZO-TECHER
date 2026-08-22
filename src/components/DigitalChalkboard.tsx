import React, { useState } from 'react';
import { ChalkboardData } from '../types';
import { BookOpen, AlertTriangle, Lightbulb, Copy, Check, Eraser, PenTool } from 'lucide-react';
import { teacherVoice } from '../utils/audio';

interface DigitalChalkboardProps {
  data?: ChalkboardData | null;
  onClear?: () => void;
}

export const DigitalChalkboard: React.FC<DigitalChalkboardProps> = ({
  data,
  onClear,
}) => {
  const [copied, setCopied] = useState(false);
  const [scratchpadNote, setScratchpadNote] = useState('');
  const [showScratchpad, setShowScratchpad] = useState(false);

  const fallbackData: ChalkboardData = {
    title: "Classroom Rule: Total Focus",
    formulaOrRule: "Consistency × Deep Understanding = Top Rank",
    steps: [
      "1. Listen to the concept without distraction",
      "2. Write formulas with your own hand immediately",
      "3. Solve at least 3 practice questions right now",
    ],
    commonMistake: "Rote memorizing without understanding root derivations.",
    keyTakeaway: "A student who understands 'WHY' will never forget 'HOW'.",
  };

  const current = data || fallbackData;

  const handleCopyNotes = () => {
    const text = `
=== ${current.title} ===
Rule / Formula: ${current.formulaOrRule || 'N/A'}
Steps:
${(current.steps || []).map((s, i) => ` ${i + 1}. ${s}`).join('\n')}

Common Pitfall: ${current.commonMistake || 'N/A'}
Golden Takeaway: ${current.keyTakeaway || 'N/A'}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    teacherVoice.playChalkSound();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id="digital-chalkboard-container"
      className="relative rounded-2xl border-8 border-amber-900/80 bg-emerald-950/95 shadow-2xl p-4 sm:p-6 text-stone-100 overflow-hidden flex flex-col justify-between"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 50% 50%, rgba(16, 185, 129, 0.08) 0%, rgba(6, 78, 59, 0.4) 100%), linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 24px 24px, 24px 24px',
      }}
    >
      {/* Top Chalkboard Wooden Header & Toolbar */}
      <div className="flex items-center justify-between border-b border-emerald-800/60 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-300 shadow-sm" />
          <h2 className="text-sm sm:text-base font-bold tracking-wide font-mono text-emerald-200 uppercase flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span>Digital Classroom Chalkboard</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="chalkboard-scratchpad-toggle"
            onClick={() => {
              setShowScratchpad(!showScratchpad);
              teacherVoice.playChalkSound();
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 ${
              showScratchpad
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-emerald-900/60 border-emerald-700 text-emerald-300 hover:bg-emerald-800'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{showScratchpad ? 'View Board Notes' : 'Chalk Scratchpad'}</span>
          </button>

          <button
            id="chalkboard-copy-btn"
            onClick={handleCopyNotes}
            title="Copy board notes to clipboard"
            className="p-1.5 rounded-lg bg-emerald-900/60 border border-emerald-700 text-emerald-300 hover:bg-emerald-800 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          {onClear && (
            <button
              id="chalkboard-clear-btn"
              onClick={() => {
                teacherVoice.playChalkSound();
                onClear();
              }}
              title="Erase Chalkboard"
              className="p-1.5 rounded-lg bg-emerald-900/60 border border-emerald-700 text-emerald-300 hover:bg-red-900/60 hover:border-red-600 transition-colors"
            >
              <Eraser className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Board Content */}
      {showScratchpad ? (
        <div className="flex-1 flex flex-col min-h-[260px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-amber-300 flex items-center gap-1">
              <span>✏️ Student Scratchpad (Write equations, notes & practice here):</span>
            </span>
            <button
              onClick={() => {
                setScratchpadNote('');
                teacherVoice.playChalkSound();
              }}
              className="text-[11px] text-stone-400 hover:text-red-300 underline"
            >
              Clear Scratchpad
            </button>
          </div>
          <textarea
            id="student-scratchpad-area"
            value={scratchpadNote}
            onChange={(e) => setScratchpadNote(e.target.value)}
            placeholder="Type your mathematical steps, grammar sentences, or Hindi notes here in chalk style..."
            className="w-full flex-1 min-h-[220px] p-4 bg-emerald-950/80 border border-dashed border-emerald-700/80 rounded-xl text-stone-100 font-mono text-sm leading-relaxed placeholder:text-emerald-600/70 focus:outline-none focus:border-amber-400 resize-none"
            style={{ fontFamily: 'Courier New, monospace' }}
          />
        </div>
      ) : (
        <div className="space-y-4 flex-1">
          {/* Board Title */}
          <div>
            <div className="text-[11px] uppercase tracking-wider font-mono text-emerald-400 font-semibold mb-0.5">
              Topic / Unit
            </div>
            <h3 className="text-lg sm:text-xl font-bold font-serif text-amber-200 tracking-wide">
              {current.title}
            </h3>
          </div>

          {/* Formula or Core Grammar / Hindi Rule Box */}
          {current.formulaOrRule && (
            <div className="p-3 sm:p-4 rounded-xl bg-emerald-900/70 border border-amber-400/40 shadow-inner">
              <div className="text-[10px] font-mono text-amber-300 uppercase tracking-wider font-bold mb-1">
                ⭐ Core Rule / Formula to Memorize
              </div>
              <div className="text-base sm:text-lg font-mono font-bold text-white tracking-wide">
                {current.formulaOrRule}
              </div>
            </div>
          )}

          {/* Definitions if present */}
          {current.definitions && current.definitions.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-emerald-300 font-semibold uppercase">
                Definitions & Key Concepts:
              </div>
              <div className="grid gap-1.5">
                {current.definitions.map((def, idx) => (
                  <div
                    key={idx}
                    className="text-xs sm:text-sm font-mono text-stone-200 bg-emerald-900/40 p-2 rounded-lg border border-emerald-800/60"
                  >
                    • {def}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step-by-Step Derivation / Working Steps */}
          {current.steps && current.steps.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-emerald-300 font-semibold uppercase">
                Step-by-Step Breakdown:
              </div>
              <div className="space-y-1.5">
                {current.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-sm font-mono text-stone-100 bg-emerald-950/90 p-2.5 rounded-lg border border-emerald-800/80"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-800 text-amber-300 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Common Pitfall / Trap Warning Box */}
          {current.commonMistake && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-700/60 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-mono font-bold text-red-300 uppercase tracking-wider">
                  ⚠️ Where 90% Students Lose Marks (Trap)
                </div>
                <div className="text-xs sm:text-sm text-red-100 mt-0.5 leading-relaxed">
                  {current.commonMistake}
                </div>
              </div>
            </div>
          )}

          {/* Golden Key Takeaway */}
          {current.keyTakeaway && (
            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/50 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider">
                  💡 RK Sir's Golden Rule
                </div>
                <div className="text-xs sm:text-sm text-amber-100 mt-0.5 font-medium leading-relaxed">
                  {current.keyTakeaway}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Chalk Tray with Decorative Chalk pieces */}
      <div className="mt-4 pt-2 border-t border-emerald-800/80 flex items-center justify-between text-[11px] font-mono text-emerald-400/80">
        <div className="flex items-center gap-2">
          {/* White & Yellow Chalk sticks */}
          <div className="w-8 h-2 bg-stone-100 rounded-sm shadow-sm opacity-90" />
          <div className="w-6 h-2 bg-amber-300 rounded-sm shadow-sm opacity-90" />
          <div className="w-7 h-2 bg-cyan-300 rounded-sm shadow-sm opacity-80" />
          <span className="text-[10px] text-emerald-400">RK Sir Blackboard Notes</span>
        </div>
        <div className="text-[10px] text-stone-400">Classroom Board v2.5</div>
      </div>
    </div>
  );
};
