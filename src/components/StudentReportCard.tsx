import React, { useState } from 'react';
import { StudentStats } from '../types';
import { Award, ShieldAlert, CheckCircle, Flame, Download, RefreshCw, Star } from 'lucide-react';
import { teacherVoice } from '../utils/audio';
import confetti from 'canvas-confetti';

interface StudentReportCardProps {
  stats: StudentStats;
  onResetStats?: () => void;
}

export const StudentReportCard: React.FC<StudentReportCardProps> = ({
  stats,
  onResetStats,
}) => {
  const [showCertificate, setShowCertificate] = useState(false);
  const [studentName, setStudentName] = useState('Diligent Student');

  const accuracy =
    stats.questionsAttempted > 0
      ? Math.round((stats.correctAnswers / stats.questionsAttempted) * 100)
      : 0;

  const avgMarks =
    stats.questionsAttempted > 0
      ? (stats.totalScore / stats.questionsAttempted).toFixed(1)
      : '0.0';

  const handleClaimCertificate = () => {
    setShowCertificate(true);
    teacherVoice.playAlertSound(true);
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 },
    });
  };

  return (
    <div id="student-report-card-panel" className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-stone-100 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span>RK Sir's Official Student Report Card</span>
          </h2>
          <p className="text-xs text-stone-400">
            Strict performance analytics, scolding records, and discipline verification.
          </p>
        </div>

        <button
          onClick={handleClaimCertificate}
          className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow hover:from-amber-400 hover:to-amber-500 transition-all flex items-center gap-1.5"
        >
          <Award className="w-4 h-4" />
          <span>View Official Certificate</span>
        </button>
      </div>

      {/* Stats KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
          <span className="text-[11px] font-mono text-stone-400 uppercase font-semibold">
            Oral Tests Solved
          </span>
          <div className="text-xl sm:text-2xl font-bold text-stone-100 font-mono">
            {stats.questionsAttempted}
          </div>
          <span className="text-[10px] text-stone-500">Total Viva Submissions</span>
        </div>

        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
          <span className="text-[11px] font-mono text-stone-400 uppercase font-semibold">
            Average Score
          </span>
          <div className="text-xl sm:text-2xl font-bold text-amber-400 font-mono">
            {avgMarks} <span className="text-xs text-stone-500">/ 10</span>
          </div>
          <span className="text-[10px] text-stone-500">{accuracy}% Accuracy Rate</span>
        </div>

        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
          <span className="text-[11px] font-mono text-stone-400 uppercase font-semibold flex items-center gap-1">
            <Flame className="w-3 h-3 text-red-400" />
            <span>Scoldings Taken</span>
          </span>
          <div className="text-xl sm:text-2xl font-bold text-red-400 font-mono">
            {stats.scoldingsCount}
          </div>
          <span className="text-[10px] text-stone-500">Discipline Truth Bombs</span>
        </div>

        <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-1">
          <span className="text-[11px] font-mono text-stone-400 uppercase font-semibold flex items-center gap-1">
            <Star className="w-3 h-3 text-emerald-400" />
            <span>Rare Shabash!</span>
          </span>
          <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
            {stats.shabashCount}
          </div>
          <span className="text-[10px] text-stone-500">Masterji Praises Unlocked</span>
        </div>
      </div>

      {/* Discipline & Focus Meter */}
      <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-stone-300 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Classroom Discipline Level:</span>
          </span>
          <span className="text-amber-400 font-mono">
            {Math.min(100, Math.max(30, stats.correctAnswers * 15 + 40))}%
          </span>
        </div>
        <div className="w-full bg-stone-900 h-2.5 rounded-full overflow-hidden border border-stone-800">
          <div
            className="h-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500 rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, Math.max(30, stats.correctAnswers * 15 + 40))}%` }}
          />
        </div>
        <p className="text-[11px] text-stone-400">
          {stats.shabashCount > 0
            ? 'RK Sir says: "Good! Keep your ego down and consistency up!"'
            : 'RK Sir says: "Wake up early, solve 20 questions daily, no excuses!"'}
        </p>
      </div>

      {/* Mastered Topics Badges */}
      <div className="space-y-2">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300">
          Mastered Concepts & Chapters:
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            'Quadratic Equations',
            'Tenses & Timeline',
            'स्वर एवं व्यंजन संधि',
            'Active vs Passive Voice',
            'Vedic Rapid Math',
            'समास के 6 भेद',
          ].map((topic, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-lg bg-stone-950 border border-stone-800 text-stone-300 text-xs font-medium flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>{topic}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-stone-950 border-4 border-amber-500/80 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowCertificate(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white text-sm"
            >
              ✕ Close
            </button>

            <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 text-amber-400 flex items-center justify-center mx-auto shadow-lg">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <div className="text-[10px] font-mono tracking-widest uppercase text-amber-400 font-bold mb-1">
                GURUSPRING ACADEMY • RK SIR DISCIPLINE DIVISION
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-100">
                Certificate of Strict Scholarship
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Awarded for surviving the toughest oral drills and mastering English, Maths, and Hindi.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-stone-900 border border-stone-800 space-y-2">
              <label className="text-[11px] text-stone-400 font-mono">Student Name:</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full text-center bg-stone-950 border border-stone-700 rounded-lg py-1.5 text-amber-300 font-bold text-sm focus:outline-none focus:border-amber-400"
              />
              <div className="text-xs text-stone-300 pt-1">
                Has officially attempted <strong>{stats.questionsAttempted}</strong> strict tests with{' '}
                <strong>{stats.shabashCount}</strong> Shabash praises under Prof. RK.
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-stone-400 border-t border-stone-800 pt-3">
              <div>Date: {new Date().toLocaleDateString()}</div>
              <div className="text-amber-400 font-bold">Signed: Prof. RK (Masterji)</div>
            </div>

            <button
              onClick={() => {
                window.print();
              }}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Print / Save Certificate</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
