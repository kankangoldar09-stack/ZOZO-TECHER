import React, { useState, useEffect, useRef } from 'react';
import { SubjectType, VivaQuestion, EvaluationResult } from '../types';
import { Volume2, Award, Clock, Flame, CheckCircle2, XCircle, ArrowRight, RefreshCw, Mic, MicOff } from 'lucide-react';
import { teacherVoice, createSpeechRecognizer } from '../utils/audio';
import confetti from 'canvas-confetti';

interface VivaOralExamProps {
  onEvaluationComplete?: (result: EvaluationResult, question: VivaQuestion) => void;
}

export const VivaOralExam: React.FC<VivaOralExamProps> = ({
  onEvaluationComplete,
}) => {
  const [subject, setSubject] = useState<SubjectType>('maths');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [vivaQuestion, setVivaQuestion] = useState<VivaQuestion | null>(null);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [isRecordingAnswer, setIsRecordingAnswer] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  const timerRef = useRef<any>(null);
  const recognizerRef = useRef<any>(null);

  // Fetch a new strict viva question
  const generateNewQuestion = async (selectedSub = subject, selectedDiff = difficulty) => {
    setIsLoadingQuestion(true);
    setEvaluation(null);
    setStudentAnswer('');
    teacherVoice.stop();

    try {
      const res = await fetch('/api/gemini/viva', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: selectedSub, difficulty: selectedDiff }),
      });
      const data: VivaQuestion = await res.json();
      setVivaQuestion(data);
      setTimeLeft(data.timeLimitSeconds || 30);

      // Play Teacher Intro + Question via Voice
      const speech = `${data.teacherIntro} ${data.question}`;
      teacherVoice.speak(speech, {
        onStart: () => {},
        onEnd: () => {
          // start timer once teacher finishes speaking
          startTimer();
        },
      });
    } catch (err) {
      console.error('Failed to generate viva question:', err);
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          teacherVoice.playAlertSound(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {}
      }
    };
  }, []);

  // Voice recording of student answer
  const toggleRecordAnswer = () => {
    if (isRecordingAnswer) {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {}
      }
      setIsRecordingAnswer(false);
    } else {
      teacherVoice.playChalkSound();
      const rec = createSpeechRecognizer(
        (transcript: string, isFinal: boolean) => {
          if (isFinal) {
            setStudentAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
          }
        },
        (err: any) => {
          console.warn('Speech err:', err);
          setIsRecordingAnswer(false);
        },
        () => setIsRecordingAnswer(false)
      );
      if (rec) {
        recognizerRef.current = rec;
        rec.start();
        setIsRecordingAnswer(true);
      }
    }
  };

  // Submit Answer to RK Sir for Strict Grading
  const submitAnswer = async () => {
    if (!vivaQuestion || !studentAnswer.trim() || isEvaluating) return;

    if (timerRef.current) clearInterval(timerRef.current);
    if (isRecordingAnswer) {
      toggleRecordAnswer();
    }

    setIsEvaluating(true);
    teacherVoice.playChalkSound();

    try {
      const res = await fetch('/api/gemini/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: vivaQuestion.question,
          studentAnswer: studentAnswer.trim(),
          subject: vivaQuestion.subject,
        }),
      });
      const data: EvaluationResult = await res.json();
      setEvaluation(data);

      onEvaluationComplete?.(data, vivaQuestion);

      if (data.marksOutOf10 >= 9) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
        teacherVoice.playAlertSound(true);
      } else {
        teacherVoice.playAlertSound(false);
      }

      // Teacher speaks feedback aloud
      teacherVoice.speak(data.speechFeedback, {
        rate: 1.05,
      });
    } catch (err) {
      console.error('Evaluation failed:', err);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div id="rk-viva-oral-exam-panel" className="bg-stone-900 border border-stone-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header with Title & Subject Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-stone-100 flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            <span>RK Sir's Strict Oral Viva Exam</span>
          </h2>
          <p className="text-xs text-stone-400">
            Rapid-fire oral questioning. Speak your answer out loud before the timer hits 0.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <select
            id="viva-subject-select"
            value={subject}
            onChange={(e) => {
              const val = e.target.value as SubjectType;
              setSubject(val);
              generateNewQuestion(val, difficulty);
            }}
            className="text-xs font-semibold bg-stone-800 text-stone-200 border border-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-400"
          >
            <option value="maths">📐 Mathematics</option>
            <option value="english">🗣️ English Course</option>
            <option value="hindi">📖 Hindi Vyakaran</option>
          </select>

          <select
            id="viva-difficulty-select"
            value={difficulty}
            onChange={(e) => {
              const val = e.target.value as any;
              setDifficulty(val);
              generateNewQuestion(subject, val);
            }}
            className="text-xs font-semibold bg-stone-800 text-stone-200 border border-stone-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-400"
          >
            <option value="easy">Level 1: Basic</option>
            <option value="medium">Level 2: Strict</option>
            <option value="hard">Level 3: Masterji Hard</option>
          </select>
        </div>
      </div>

      {/* Main Question Display Area */}
      {!vivaQuestion ? (
        <div className="text-center py-10 space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-stone-200 font-bold text-base">Ready for Oral Viva?</h3>
            <p className="text-stone-400 text-xs max-w-md mx-auto mt-1">
              RK Sir will verbally ask a strict conceptual question. You must speak your answer with total precision.
            </p>
          </div>
          <button
            id="start-viva-btn"
            onClick={() => generateNewQuestion()}
            disabled={isLoadingQuestion}
            className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-amber-600 text-white font-bold text-sm rounded-xl shadow-lg hover:from-red-500 hover:to-amber-500 transition-all inline-flex items-center gap-2"
          >
            {isLoadingQuestion ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Flame className="w-4 h-4" />
            )}
            <span>Begin Oral Exam Now</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Question Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-950 border border-stone-800 relative">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {vivaQuestion.topic}
                </span>
                <span className="text-xs text-stone-400 font-mono">
                  Subject: {vivaQuestion.subject.toUpperCase()}
                </span>
              </div>

              {/* Timer Badge */}
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                  timeLeft <= 5
                    ? 'bg-red-500/20 text-red-400 border-red-500 animate-ping'
                    : timeLeft <= 10
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                    : 'bg-stone-800 text-stone-300 border-stone-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
              </div>
            </div>

            {/* Spoken Intro */}
            <div className="text-xs text-amber-400 font-medium italic mb-1.5">
              "{vivaQuestion.teacherIntro}"
            </div>

            {/* The Question */}
            <div className="text-base sm:text-lg font-bold text-stone-100 leading-snug">
              {vivaQuestion.question}
            </div>

            {/* Speak again button */}
            <div className="mt-3 flex items-center justify-between border-t border-stone-800/80 pt-2">
              <button
                onClick={() => teacherVoice.speak(`${vivaQuestion.teacherIntro} ${vivaQuestion.question}`)}
                className="text-xs text-stone-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Repeat Question Voice</span>
              </button>

              <button
                onClick={() => generateNewQuestion()}
                disabled={isLoadingQuestion}
                className="text-xs text-stone-400 hover:text-stone-200 flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Next Question</span>
              </button>
            </div>
          </div>

          {/* Student Answer Box */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-300">
                Your Answer (Speak via Mic or Type):
              </label>
              {isRecordingAnswer && (
                <span className="text-xs text-red-400 font-medium animate-pulse flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  Recording your spoken answer...
                </span>
              )}
            </div>

            <div className="relative">
              <textarea
                id="viva-student-answer-textarea"
                rows={3}
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Click the microphone to speak your answer, or type it here..."
                className="w-full p-3.5 bg-stone-950 border border-stone-700 rounded-xl text-stone-100 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Action Buttons: Voice Mic + Submit Button */}
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                id="viva-mic-record-btn"
                onClick={toggleRecordAnswer}
                className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all ${
                  isRecordingAnswer
                    ? 'bg-red-600 border-red-500 text-white animate-pulse'
                    : 'bg-stone-800 border-stone-700 text-amber-400 hover:bg-stone-750'
                }`}
              >
                {isRecordingAnswer ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isRecordingAnswer ? 'Stop Recording' : 'Speak Answer'}</span>
              </button>

              <button
                type="button"
                id="viva-submit-answer-btn"
                onClick={submitAnswer}
                disabled={isEvaluating || !studentAnswer.trim()}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold text-xs rounded-xl shadow hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2"
              >
                {isEvaluating ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                <span>Submit to RK Sir</span>
              </button>
            </div>
          </div>

          {/* Strict Evaluation Card Result */}
          {evaluation && (
            <div
              id="viva-evaluation-result-card"
              className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                evaluation.marksOutOf10 >= 8
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-stone-100'
                  : evaluation.marksOutOf10 >= 5
                  ? 'bg-amber-950/40 border-amber-600/60 text-stone-100'
                  : 'bg-red-950/40 border-red-600/60 text-stone-100'
              }`}
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
                <div className="flex items-center gap-2">
                  {evaluation.marksOutOf10 >= 8 ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                  <span className="font-bold text-sm">
                    Verdict: {evaluation.verdict}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-900 border border-stone-700 text-xs font-mono font-bold">
                  <span>Marks:</span>
                  <span
                    className={
                      evaluation.marksOutOf10 >= 8
                        ? 'text-emerald-400'
                        : evaluation.marksOutOf10 >= 5
                        ? 'text-amber-400'
                        : 'text-red-400'
                    }
                  >
                    {evaluation.marksOutOf10}/10
                  </span>
                </div>
              </div>

              {/* Spoken Feedback from RK Sir */}
              <div className="p-3 bg-stone-900/80 rounded-xl border border-stone-800">
                <div className="text-[11px] font-mono text-amber-400 font-bold uppercase mb-1">
                  RK Sir's Verbal Scolding & Review:
                </div>
                <p className="text-xs sm:text-sm text-stone-200 italic leading-relaxed">
                  "{evaluation.speechFeedback}"
                </p>
              </div>

              {/* Detailed Breakdown */}
              <div className="text-xs text-stone-300 space-y-1.5">
                <div>
                  <strong className="text-stone-100">Analysis:</strong> {evaluation.detailedCorrection}
                </div>
                <div>
                  <strong className="text-emerald-300">Model Correct Answer:</strong> {evaluation.correctAnswer}
                </div>
              </div>

              {/* Next Question Action */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => generateNewQuestion()}
                  className="px-4 py-2 bg-stone-800 text-amber-300 hover:bg-stone-750 text-xs font-bold rounded-xl border border-stone-700 flex items-center gap-1.5"
                >
                  <span>Next Viva Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
