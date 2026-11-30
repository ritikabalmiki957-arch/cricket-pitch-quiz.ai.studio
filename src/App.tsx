/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CRICKET_QUESTIONS, type CricketQuestion } from './data/questions';
import {
  playCorrectSound,
  playFinishSound,
  playTickSound,
  playWrongSound,
} from './utils/sound';

const QUESTION_DURATION_SECONDS = 15;
const QUESTION_DURATION_MS = QUESTION_DURATION_SECONDS * 1000;
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
const STADIUM_BANNER_SRC =
  '/src/assets/images/cricket_stadium_banner_1796021499548.jpg';

type GamePhase = 'PLAYING' | 'ANSWERED' | 'FINISHED';

interface AnswerRecord {
  questionId: number;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  timedOut: boolean;
}

function getScoreVerdict(score: number): { title: string; subtitle: string } {
  if (score === 10) {
    return {
      title: 'Unbeaten Century',
      subtitle: 'A flawless 10 out of 10 innings—every single delivery dispatched cleanly.',
    };
  }
  if (score >= 8) {
    return {
      title: 'Match-Winning Knock',
      subtitle: 'Commanding cricket knowledge across rules, records, and history.',
    };
  }
  if (score >= 6) {
    return {
      title: 'Solid Half-Century',
      subtitle: 'A reliable performance at the crease with just a few tricky balls missed.',
    };
  }
  if (score >= 4) {
    return {
      title: 'Steady Partnership',
      subtitle: 'Good fundamentals—one more round will sharpen your strike rate.',
    };
  }
  return {
    title: 'Back to the Nets',
    subtitle: 'Tough pitch today. Review the answers below and take guard again.',
  };
}

export default function App() {
  const [questions] = useState<CricketQuestion[]>(CRICKET_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('PLAYING');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [msLeft, setMsLeft] = useState(QUESTION_DURATION_MS);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bannerError, setBannerError] = useState(false);

  const deadlineRef = useRef<number>(Date.now() + QUESTION_DURATION_MS);
  const lastTickSecondRef = useRef<number>(QUESTION_DURATION_SECONDS);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const score = records.filter((r) => r.isCorrect).length;
  const secondsLeft = Math.max(0, Math.ceil(msLeft / 1000));
  const timerProgress = Math.max(0, Math.min(1, msLeft / QUESTION_DURATION_MS));
  const isUrgent = phase === 'PLAYING' && secondsLeft <= 5 && secondsLeft > 0;

  const finalizeQuestion = useCallback(
    (choiceIndex: number | null, didTimeOut: boolean) => {
      if (phase !== 'PLAYING') return;

      const isCorrect =
        choiceIndex !== null && choiceIndex === currentQuestion.correctIndex;

      setSelectedIndex(choiceIndex);
      setTimedOut(didTimeOut);
      setPhase('ANSWERED');
      if (didTimeOut) {
        setMsLeft(0);
      }

      setRecords((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          selectedIndex: choiceIndex,
          correctIndex: currentQuestion.correctIndex,
          isCorrect,
          timedOut: didTimeOut,
        },
      ]);

      if (soundEnabledRef.current) {
        if (isCorrect) {
          playCorrectSound();
        } else {
          playWrongSound();
        }
      }
    },
    [phase, currentQuestion]
  );

  // Accurate, drift-free 15-second countdown timer per question
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    deadlineRef.current = Date.now() + QUESTION_DURATION_MS;
    lastTickSecondRef.current = QUESTION_DURATION_SECONDS;
    setMsLeft(QUESTION_DURATION_MS);

    let frameId = 0;

    const tick = () => {
      const remaining = deadlineRef.current - Date.now();
      if (remaining <= 0) {
        setMsLeft(0);
        finalizeQuestion(null, true);
        return;
      }

      setMsLeft(remaining);

      const wholeSeconds = Math.ceil(remaining / 1000);
      if (
        wholeSeconds !== lastTickSecondRef.current &&
        wholeSeconds <= 3 &&
        wholeSeconds >= 1
      ) {
        lastTickSecondRef.current = wholeSeconds;
        if (soundEnabledRef.current) {
          playTickSound();
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [phase, currentIndex, finalizeQuestion]);

  const handleNext = useCallback(() => {
    if (phase !== 'ANSWERED') return;

    if (currentIndex + 1 >= totalQuestions) {
      setPhase('FINISHED');
      if (soundEnabledRef.current) {
        playFinishSound();
      }
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedIndex(null);
    setTimedOut(false);
    setMsLeft(QUESTION_DURATION_MS);
    setPhase('PLAYING');
  }, [phase, currentIndex, totalQuestions]);

  const handlePlayAgain = useCallback(() => {
    setCurrentIndex(0);
    setSelectedIndex(null);
    setTimedOut(false);
    setRecords([]);
    setMsLeft(QUESTION_DURATION_MS);
    setPhase('PLAYING');
  }, []);

  // Keyboard shortcuts: 1-4 or A-D to answer; Enter / Space to advance or restart
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (phase === 'PLAYING') {
        const key = event.key.toUpperCase();
        const keyToIndex: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          A: 0,
          B: 1,
          C: 2,
          D: 3,
        };
        if (key in keyToIndex) {
          event.preventDefault();
          finalizeQuestion(keyToIndex[key], false);
        }
      } else if (phase === 'ANSWERED') {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleNext();
        }
      } else if (phase === 'FINISHED') {
        if (event.key === 'Enter') {
          event.preventDefault();
          handlePlayAgain();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, finalizeQuestion, handleNext, handlePlayAgain]);

  const isAnswerCorrect =
    phase === 'ANSWERED' &&
    selectedIndex !== null &&
    selectedIndex === currentQuestion.correctIndex;

  const correctAnswerText = currentQuestion.options[currentQuestion.correctIndex];
  const verdict = getScoreVerdict(score);

  return (
    <div className="min-h-screen w-full bg-[#ECF2F9] text-[#0B1F3A] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-[880px] bg-white rounded-2xl border border-[#D4E1F0] shadow-[0_14px_36px_-14px_rgba(11,31,58,0.14)] overflow-hidden">
        {/* Stadium Scoreboard Header */}
        <header className="relative bg-[#0B2249] text-white overflow-hidden">
          {!bannerError ? (
            <img
              src={STADIUM_BANNER_SRC}
              alt="Cricket stadium under blue twilight sky and warm orange floodlights"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#0B2249] via-[#133873] to-[#7C2D12]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#081A3A]/92 via-[#0C2654]/80 to-[#081A3A]/90"
          />

          <div className="relative z-10 flex items-center justify-between gap-4 px-6 py-5 sm:px-8">
            <div className="min-w-0">
              <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-tight whitespace-nowrap">
                Cricket Pitch Quiz
              </h1>
              <p className="mt-1 flex items-center gap-2 text-xs sm:text-sm text-[#BFDBFE] tracking-[0.01em]">
                <span>{totalQuestions} Questions</span>
                <span aria-hidden="true">·</span>
                <span>{QUESTION_DURATION_SECONDS}s Timer</span>
              </p>
            </div>

            <div className="flex items-center gap-4 sm:gap-6 shrink-0">
              <div className="text-right">
                <div className="text-xs font-medium text-[#BFDBFE]">Score</div>
                <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums leading-tight text-white">
                  {score}
                  <span className="text-[#93C5FD] font-medium">/{totalQuestions}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="h-11 w-11 rounded-xl border border-white/20 bg-[#0B2249]/60 text-white hover:bg-[#EA580C] hover:border-[#EA580C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB923C] transition-colors duration-150 flex items-center justify-center shrink-0"
              >
                {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* 10-Question Progress Strip */}
          <div
            className="relative z-10 grid grid-cols-10 gap-1.5 px-6 pb-4 sm:px-8"
            aria-label="Quiz progress"
          >
            {questions.map((q, idx) => {
              const record = records[idx];
              let barClass = 'bg-white/20';

              if (record) {
                barClass = record.isCorrect ? 'bg-[#34D399]' : 'bg-[#F87171]';
              } else if (phase !== 'FINISHED' && idx === currentIndex) {
                barClass = 'bg-[#F97316]';
              }

              return (
                <div
                  key={q.id}
                  className={`h-1.5 rounded-full transition-colors duration-200 ${barClass}`}
                />
              );
            })}
          </div>
        </header>

        {/* Active Quiz Stage */}
        {phase !== 'FINISHED' ? (
          <section className="px-6 py-6 sm:px-8 sm:py-7">
            {/* Question Metadata & 15-Second Timer */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[#3B5578]">
                <span className="font-semibold text-[#0B2249] tabular-nums">
                  Question {currentIndex + 1} of {totalQuestions}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.topic}</span>
              </div>

              <div
                className={`flex items-center gap-2 font-mono text-sm font-semibold tabular-nums ${
                  timedOut
                    ? 'text-[#B91C1C]'
                    : isUrgent
                      ? 'text-[#C2410C]'
                      : 'text-[#0B2249]'
                }`}
                aria-live="off"
              >
                <Clock
                  className={`h-4 w-4 ${
                    timedOut
                      ? 'text-[#DC2626]'
                      : isUrgent
                        ? 'text-[#EA580C]'
                        : 'text-[#1D4ED8]'
                  }`}
                />
                <span>
                  {timedOut
                    ? "Time's up"
                    : `${String(secondsLeft).padStart(2, '0')}s left`}
                </span>
                {isUrgent && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-xs font-semibold text-[#C2410C]">
                      Hurry
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Smooth 15-Second Countdown Bar (Compositor-Only scaleX) */}
            <div
              className="mt-3 h-2 w-full rounded-full bg-[#E2ECF7] overflow-hidden"
              role="progressbar"
              aria-label="Time remaining"
              aria-valuemin={0}
              aria-valuemax={QUESTION_DURATION_SECONDS}
              aria-valuenow={secondsLeft}
            >
              <div
                className={`h-full w-full origin-left rounded-full transition-colors duration-150 ${
                  timedOut
                    ? 'bg-[#DC2626]'
                    : isUrgent
                      ? 'bg-[#DC2626]'
                      : phase === 'ANSWERED'
                        ? 'bg-[#1D4ED8]'
                        : 'bg-[#F97316]'
                }`}
                style={{ transform: `scaleX(${timerProgress})` }}
              />
            </div>

            {/* Question Prompt */}
            <h2
              className="mt-6 font-display text-xl sm:text-[26px] font-bold text-[#0B1F3A] leading-snug tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {currentQuestion.question}
            </h2>

            {/* 4 Multiple-Choice Options */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;

                let containerClasses =
                  'bg-[#F8FBFF] border-[#D4E1F0] text-[#0B1F3A] hover:bg-[#FFF7ED] hover:border-[#F97316]';
                let markerClasses =
                  'bg-[#E6EFFA] text-[#0B2249] group-hover:bg-[#EA580C] group-hover:text-white';
                let statusText: string | null = null;
                let statusTone = '';

                if (phase === 'ANSWERED') {
                  if (isCorrectOption) {
                    containerClasses =
                      'bg-[#F0FDF4] border-[#16A34A] text-[#0B1F3A]';
                    markerClasses = 'bg-[#15803D] text-white';
                    statusText = 'Correct';
                    statusTone = 'text-[#15803D]';
                  } else if (isSelected && !isCorrectOption) {
                    containerClasses =
                      'bg-[#FEF2F2] border-[#DC2626] text-[#0B1F3A]';
                    markerClasses = 'bg-[#B91C1C] text-white';
                    statusText = 'Wrong';
                    statusTone = 'text-[#B91C1C]';
                  } else {
                    containerClasses =
                      'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] opacity-70';
                    markerClasses = 'bg-[#E2E8F0] text-[#64748B]';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={phase !== 'PLAYING'}
                    onClick={() => finalizeQuestion(idx, false)}
                    className={`group w-full min-h-[64px] rounded-xl border px-4 py-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] flex items-center justify-between gap-3 ${containerClasses}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`h-8 w-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 transition-colors duration-150 ${markerClasses}`}
                      >
                        {phase === 'ANSWERED' && isCorrectOption ? (
                          <Check className="h-4 w-4 stroke-[2.5]" />
                        ) : phase === 'ANSWERED' && isSelected && !isCorrectOption ? (
                          <X className="h-4 w-4 stroke-[2.5]" />
                        ) : (
                          OPTION_LABELS[idx]
                        )}
                      </span>
                      <span className="text-[15px] sm:text-base font-semibold leading-snug">
                        {option}
                      </span>
                    </div>

                    {statusText && (
                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 ${statusTone}`}
                      >
                        {statusText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Panel (Right/Wrong + Correct Answer + Next Action) */}
            <div className="mt-6 min-h-[104px]" aria-live="polite">
              {phase === 'ANSWERED' ? (
                <div
                  className={`rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isAnswerCorrect
                      ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                      : 'bg-[#FFF7ED] border-[#FDBA74]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      {isAnswerCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                          <Check className="h-4 w-4 stroke-[2.5]" />
                          Right!
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#B91C1C]">
                          {timedOut ? (
                            <Clock className="h-4 w-4 stroke-[2.25]" />
                          ) : (
                            <X className="h-4 w-4 stroke-[2.5]" />
                          )}
                          {timedOut ? "Time's up — Wrong" : 'Wrong'}
                        </span>
                      )}
                      <span aria-hidden="true" className="text-[#94A3B8]">
                        ·
                      </span>
                      <span className="text-[#0B2249]">
                        Correct answer: {correctAnswerText}
                      </span>
                    </div>
                    <p className="text-sm text-[#334155] leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2249] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>
                      {currentIndex + 1 === totalQuestions
                        ? 'See Final Score'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="pt-2 border-t border-[#E6EFF8] flex items-center justify-between gap-4 text-xs sm:text-sm text-[#526B8C]">
                  <span>Select one answer before the 15-second timer runs out.</span>
                  <span className="hidden sm:inline font-mono text-xs text-[#64748B] whitespace-nowrap shrink-0">
                    Keys A–D or 1–4
                  </span>
                </div>
              )}
            </div>
          </section>
        ) : (
          /* End of Quiz Scoreboard & Play Again */
          <section className="px-6 py-6 sm:px-8 sm:py-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#E2ECF7]">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center shrink-0">
                  <Trophy className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-4xl sm:text-[42px] font-bold tabular-nums text-[#0B2249] leading-none">
                      {score}/{totalQuestions}
                    </span>
                    <span className="text-sm font-semibold text-[#EA580C] tabular-nums">
                      {Math.round((score / totalQuestions) * 100)}% correct
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-[#0B1F3A]">
                    {verdict.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#475569] max-w-md leading-relaxed">
                    {verdict.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlayAgain}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm sm:text-base font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2249] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
            </div>

            {/* Compact 10-Question Recap Grid */}
            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#526B8C] mb-3">
                <span>Match Scorecard</span>
                <span className="tabular-nums">
                  {score} Right · {totalQuestions - score} Wrong
                </span>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 border-t border-[#E6EFF8]">
                {questions.map((q, idx) => {
                  const rec = records[idx];
                  const correct = rec?.isCorrect ?? false;
                  const answerLabel = q.options[q.correctIndex];

                  return (
                    <li
                      key={q.id}
                      className="py-2.5 border-b border-[#E6EFF8] flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 ${
                            correct
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                          aria-label={correct ? 'Right' : 'Wrong'}
                        >
                          {correct ? (
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          ) : (
                            <X className="h-3.5 w-3.5 stroke-[2.5]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[#0B1F3A] font-medium truncate">
                            <span className="font-mono text-xs text-[#64748B] mr-1.5 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            {q.topic}
                          </div>
                          <div className="text-xs text-[#526B8C] truncate">
                            Answer: {answerLabel}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                          correct ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {correct ? 'Right' : rec?.timedOut ? 'Timed out' : 'Wrong'}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
