import React, { useState } from 'react';
import { RealityCheck } from '../types';
import { Flame, ShieldAlert, Sparkles, Volume2, RefreshCw } from 'lucide-react';
import { teacherVoice } from '../utils/audio';

interface SahiBaatTruthModalProps {
  onClose?: () => void;
}

export const SahiBaatTruthModal: React.FC<SahiBaatTruthModalProps> = ({
  onClose,
}) => {
  const [category, setCategory] = useState<'procrastination' | 'phone_addiction' | 'fear_of_maths' | 'wasting_time'>('procrastination');
  const [loading, setLoading] = useState(false);
  const [realityData, setRealityData] = useState<RealityCheck | null>({
    quote: "Social media reels dekhne se 99 percentile nahi banta, pen ghisne se banta hai!",
    brutalTruth: "Jab aap aalsi bankar bistar par baithe ho, tab koi dusra student library me 50 questions solve kar raha hai.",
    actionRules: [
      "Phone ko dusre kamre me silent karke rakho jab tak chapter complete na ho",
      "Pomodoro technique: 45 minutes deep study + 5 minutes formula revision",
      "Raat ko sone se pehle agle din ka target notebook me likho"
    ],
    punchline: "Exams result me mehnat dikhti hai, bahane nahi!",
    angerLevel: 80,
  });

  const fetchRealityCheck = async (cat = category) => {
    setLoading(true);
    teacherVoice.playChalkSound();
    try {
      const res = await fetch('/api/gemini/reality-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: cat }),
      });
      const data: RealityCheck = await res.json();
      setRealityData(data);

      teacherVoice.speak(`${data.quote} ${data.punchline}`, {
        rate: 1.05,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="sahi-baat-generator-panel" className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-red-400 flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            <span>RK Sir's "Sahi Baat" Reality Check Generator</span>
          </h2>
          <p className="text-xs text-stone-400">
            Unfiltered truth bombs to cure procrastination, laziness, and student excuses.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <select
            id="sahi-baat-category-select"
            value={category}
            onChange={(e) => {
              const val = e.target.value as any;
              setCategory(val);
              fetchRealityCheck(val);
            }}
            className="text-xs font-semibold bg-stone-800 text-stone-200 border border-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-400"
          >
            <option value="procrastination">Procrastination & "Kal Karunga"</option>
            <option value="phone_addiction">Mobile Phone & Reels Addiction</option>
            <option value="fear_of_maths">Fear of Maths & Formulas</option>
            <option value="wasting_time">Wasting Time with Friends</option>
          </select>
        </div>
      </div>

      {realityData && (
        <div className="space-y-4">
          {/* Savage Quote Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-stone-950 to-red-950/40 border border-red-800/60 relative overflow-hidden shadow-lg">
            <div className="text-[10px] font-mono font-bold uppercase text-red-400 mb-1 flex items-center gap-1">
              <span>🔥 The Raw Truth ("Sahi Baat"):</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-stone-100 font-serif leading-snug">
              "{realityData.quote}"
            </p>
            <div className="mt-3 text-xs text-stone-300 bg-stone-900/90 p-3 rounded-xl border border-stone-800">
              <strong className="text-amber-400">Brutal Reality:</strong> {realityData.brutalTruth}
            </div>
          </div>

          {/* Action Rules */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>3 Non-Negotiable Rules from RK Sir:</span>
            </h4>
            <div className="grid gap-2 sm:grid-cols-3">
              {realityData.actionRules.map((rule, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-200 flex items-start gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-red-900/60 text-red-300 text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{rule}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Punchline */}
          <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-600/40 text-xs text-amber-200 font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{realityData.punchline}</span>
            </div>

            <button
              onClick={() => teacherVoice.speak(`${realityData.quote} ${realityData.punchline}`)}
              className="p-1 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
              title="Speak this reality check"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Generate Another */}
          <div className="flex justify-end pt-1">
            <button
              id="fetch-another-truth-btn"
              onClick={() => fetchRealityCheck()}
              disabled={loading}
              className="px-4 py-2 bg-stone-800 hover:bg-stone-750 text-stone-200 hover:text-white text-xs font-bold rounded-xl border border-stone-700 flex items-center gap-2 transition-all"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Flame className="w-3.5 h-3.5 text-red-400" />}
              <span>Get Another Reality Check</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
