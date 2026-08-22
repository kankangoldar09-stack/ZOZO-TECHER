import React, { useState } from 'react';
import { SubjectType, ChapterLesson } from '../types';
import { BookOpen, GraduationCap, Flame, Play, CheckCircle, ChevronRight, RefreshCw, Volume2 } from 'lucide-react';
import { teacherVoice } from '../utils/audio';

interface CurriculumLibraryProps {
  onLoadLessonToChalkboard: (lesson: ChapterLesson) => void;
}

export const CurriculumLibrary: React.FC<CurriculumLibraryProps> = ({
  onLoadLessonToChalkboard,
}) => {
  const [activeTab, setActiveTab] = useState<SubjectType>('english');
  const [loadingTopic, setLoadingTopic] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<ChapterLesson | null>(null);

  const curriculums = {
    english: [
      {
        id: 'eng-1',
        title: 'Mastery of 12 Tenses & Time Logic',
        desc: 'Eliminate confusion between Simple Past and Present Perfect with strict timeline rules.',
        duration: '10 min lecture',
        level: 'Core Grammar',
      },
      {
        id: 'eng-2',
        title: 'Active & Passive Voice Transformation',
        desc: 'Master subject-verb-object inversion and tense-shifting rules without losing marks.',
        duration: '12 min lecture',
        level: 'Board Exam Essential',
      },
      {
        id: 'eng-3',
        title: 'Direct and Indirect (Reported) Speech',
        desc: 'Master pronoun shifts, back-shifting of tenses, and modal verb conversions.',
        duration: '15 min lecture',
        level: 'Advanced Grammar',
      },
      {
        id: 'eng-4',
        title: 'Top 10 Indian English Blunders Fixed',
        desc: 'Fix "revert back", "prepone", "myself...", and wrong preposition habits permanently.',
        duration: '8 min drill',
        level: 'Fluency & Interview',
      },
      {
        id: 'eng-5',
        title: 'Spoken English Confidence & Sentence Structure',
        desc: 'Subject-Verb agreement, question tags, and instantaneous fluent framing.',
        duration: '14 min drill',
        level: 'Spoken Masterclass',
      },
    ],
    maths: [
      {
        id: 'math-1',
        title: 'Quadratic Equations & Discriminant Mastery',
        desc: 'Standard form ax²+bx+c=0, nature of roots, sum/product formulas, and word problems.',
        duration: '15 min lecture',
        level: 'Algebra Core',
      },
      {
        id: 'math-2',
        title: 'Vedic Math: 5-Second Mental Calculation',
        desc: 'Rapid multiplication, squaring numbers ending in 5, and instant mental arithmetic.',
        duration: '10 min speed drill',
        level: 'Speed Math',
      },
      {
        id: 'math-3',
        title: 'Trigonometric Identities & Derivations',
        desc: 'sin²θ + cos²θ = 1, complementary angles, and heights & distances tricks.',
        duration: '18 min lecture',
        level: 'Trigonometry',
      },
      {
        id: 'math-4',
        title: 'Calculus: Derivatives & The Power/Chain Rule',
        desc: 'Rate of change, differentiation from first principles, and chain rule step-by-step.',
        duration: '20 min lecture',
        level: 'Higher Math',
      },
      {
        id: 'math-5',
        title: 'Percentage, Profit & Loss Rapid Shortcuts',
        desc: 'Fraction to percentage conversion table and marked price discount formulas.',
        duration: '12 min drill',
        level: 'Competitive Aptitude',
      },
    ],
    hindi: [
      {
        id: 'hin-1',
        title: 'संधि एवं विच्छेद (स्वर, व्यंजन, विसर्ग)',
        desc: 'दीर्घ, गुण, वृद्धि, यण और अयादि संधि के अचूक नियम और पहचानने की तकनीक।',
        duration: '15 min lecture',
        level: 'व्याकरण आधार',
      },
      {
        id: 'hin-2',
        title: 'समास के 6 भेद और पहचानने की जादुई ट्रिक',
        desc: 'अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वन्द्व और बहुव्रीहि समास का सटीक विश्लेषण।',
        duration: '12 min lecture',
        level: 'व्याकरण विशेष',
      },
      {
        id: 'hin-3',
        title: 'शुद्ध वर्तनी एवं सामान्य अशुद्धियाँ (Spelling Rules)',
        desc: 'कवयित्री, उज्ज्वल, आशीर्वाद, शृंगार जैसे 50 सबसे ज्यादा गलत लिखे जाने वाले शब्द।',
        duration: '10 min drill',
        level: 'शुद्ध लेखन',
      },
      {
        id: 'hin-4',
        title: 'मुहावरे एवं लोकोक्तियाँ (सटीक अर्थ व वाक्य प्रयोग)',
        desc: 'अंगूठा दिखाना, ईंट का जवाब पत्थर से देना, चिराग तले अंधेरा - वास्तविक जीवन उदाहरण।',
        duration: '10 min drill',
        level: 'साहित्य व मुहावरे',
      },
      {
        id: 'hin-5',
        title: 'कबीर, रहीम और तुलसीदास के नीति दोहे',
        desc: 'काल करे सो आज कर..., रहिमन पानी राखिए... - परीक्षा व्याख्या और जीवन अनुशासन।',
        duration: '14 min lecture',
        level: 'नीति दोहा',
      },
    ],
    discipline: [
      {
        id: 'disc-1',
        title: 'Mobile Phone Addiction vs 99% Percentile',
        desc: 'Why scrolling short reels destroys brain dopamine & how to build 6-hour deep focus.',
        duration: '8 min reality check',
        level: 'Mindset',
      },
      {
        id: 'disc-2',
        title: 'RK Sir 4:30 AM Discipline & Revision Protocol',
        desc: 'Active recall spaced repetition framework to retain 100% of formulas without forgetting.',
        duration: '10 min reality check',
        level: 'Routine',
      },
      {
        id: 'disc-3',
        title: 'How to Conquer Exam Hall Fear & Panic',
        desc: 'Mental toughness conditioning and first 15-minute paper solving strategy.',
        duration: '9 min reality check',
        level: 'Exam Strategy',
      },
    ],
    all: [],
  };

  const handleOpenTopic = async (topicTitle: string, sub: SubjectType) => {
    setLoadingTopic(topicTitle);
    teacherVoice.playChalkSound();

    try {
      const res = await fetch('/api/gemini/lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: sub, topic: topicTitle }),
      });
      const data: ChapterLesson = await res.json();
      setActiveLesson(data);
      onLoadLessonToChalkboard(data);

      // RK Sir delivers speech intro
      teacherVoice.speak(data.speechIntro, {
        rate: 1.05,
      });
    } catch (err) {
      console.error('Failed to load chapter lesson:', err);
    } finally {
      setLoadingTopic(null);
    }
  };

  const topics = curriculums[activeTab] || curriculums.english;

  return (
    <div id="rk-curriculum-library" className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-stone-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-400" />
            <span>Strict Masterclass Curriculums</span>
          </h2>
          <p className="text-xs text-stone-400">
            Click any lesson topic for a full voice lecture and digital chalkboard notes from RK Sir.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'english', label: '🗣️ English Course' },
            { id: 'maths', label: '📐 Mathematics' },
            { id: 'hindi', label: '📖 Hindi Vyakaran' },
            { id: 'discipline', label: '🔥 Sahi Baat' },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`curriculum-tab-${tab.id}`}
              onClick={() => {
                setActiveTab(tab.id as SubjectType);
                teacherVoice.playChalkSound();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-stone-950 border-amber-400 shadow'
                  : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-750 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lesson List Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {topics.map((item) => (
          <div
            key={item.id}
            id={`curriculum-item-${item.id}`}
            className="p-4 rounded-xl bg-stone-950/80 border border-stone-800 hover:border-amber-500/60 hover:bg-stone-950 transition-all flex flex-col justify-between group cursor-pointer shadow-md"
            onClick={() => handleOpenTopic(item.title, activeTab)}
          >
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                <span className="px-2 py-0.5 rounded bg-stone-800 text-amber-300 font-semibold border border-stone-700">
                  {item.level}
                </span>
                <span className="text-stone-400">{item.duration}</span>
              </div>
              <h3 className="text-sm font-bold text-stone-100 group-hover:text-amber-300 transition-colors line-clamp-2">
                {item.title}
              </h3>
              <p className="text-xs text-stone-400 mt-1.5 line-clamp-2 leading-relaxed">
                {item.desc}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-800/80 flex items-center justify-between">
              <span className="text-xs text-amber-400 font-semibold flex items-center gap-1 group-hover:underline">
                {loadingTopic === item.title ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading Lesson...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-amber-400" />
                    <span>Start Masterclass</span>
                  </>
                )}
              </span>
              <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-amber-400 transition-colors" />
            </div>
          </div>
        ))}
      </div>

      {/* Active Lesson Modal / Expandable Preview */}
      {activeLesson && (
        <div className="p-4 sm:p-5 rounded-2xl bg-stone-950 border border-amber-500/40 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-amber-400 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30">
                Active Masterclass Lesson
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                {activeLesson.topic}
              </h3>
            </div>

            <button
              onClick={() => teacherVoice.speak(activeLesson.speechIntro)}
              className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Replay Teacher Intro Voice</span>
            </button>
          </div>

          {/* Teacher Monologue */}
          <div className="p-3 bg-stone-900 rounded-xl border border-stone-800 text-xs sm:text-sm text-stone-200 italic leading-relaxed">
            "{activeLesson.speechIntro}"
          </div>

          {/* Practice Problems with step by step answers */}
          {activeLesson.practiceProblems && activeLesson.practiceProblems.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                🔥 Practice Questions & Solutions:
              </h4>
              <div className="grid gap-3 sm:grid-cols-3">
                {activeLesson.practiceProblems.map((prob, i) => (
                  <div key={i} className="p-3 rounded-xl bg-stone-900 border border-stone-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-amber-400">Q{i + 1} ({prob.difficulty})</span>
                    </div>
                    <p className="text-xs text-stone-100 font-semibold">{prob.problem}</p>
                    <div className="text-[11px] text-amber-300/90 font-mono bg-stone-950 p-2 rounded border border-stone-800">
                      <strong>Hint:</strong> {prob.hint}
                    </div>
                    <div className="text-[11px] text-stone-300 font-mono bg-stone-950 p-2 rounded border border-stone-800">
                      <strong className="text-emerald-400">Solution:</strong> {prob.solution}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sahi Baat Gyaan */}
          {activeLesson.sahiBaatGyaan && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-600/40 text-xs text-amber-200">
              <strong className="font-bold uppercase tracking-wider block text-amber-400 text-[10px] mb-1">
                💬 RK Sir's "Sahi Baat" Study Advice:
              </strong>
              {activeLesson.sahiBaatGyaan}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
