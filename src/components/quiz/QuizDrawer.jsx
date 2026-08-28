import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, 
  X, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  Award, 
  RotateCcw, 
  Sparkles, 
  ShieldCheck, 
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { useQuizStore } from '../../store/useQuizStore.js';
import { LAB_XP_CONFIG } from '../../core/learning/progressConfig.js';
import CertificateModal from './CertificateModal.jsx';

export default function QuizDrawer({ labId }) {
  const isDrawerOpen = useQuizStore((s) => s.isDrawerOpen);
  const activeLabId = useQuizStore((s) => s.activeLabId);
  const questions = useQuizStore((s) => s.questions);
  const currentIndex = useQuizStore((s) => s.currentIndex);
  const selectedAnswers = useQuizStore((s) => s.selectedAnswers);
  const isSubmitted = useQuizStore((s) => s.isSubmitted);
  const score = useQuizStore((s) => s.score);
  const scorePercent = useQuizStore((s) => s.scorePercent);
  const showCertModal = useQuizStore((s) => s.showCertModal);

  const openQuiz = useQuizStore((s) => s.openQuiz);
  const closeQuiz = useQuizStore((s) => s.closeQuiz);
  const selectAnswer = useQuizStore((s) => s.selectAnswer);
  const nextQuestion = useQuizStore((s) => s.nextQuestion);
  const prevQuestion = useQuizStore((s) => s.prevQuestion);
  const goToQuestion = useQuizStore((s) => s.goToQuestion);
  const submitQuiz = useQuizStore((s) => s.submitQuiz);
  const restartQuiz = useQuizStore((s) => s.restartQuiz);
  const openCertModal = useQuizStore((s) => s.openCertModal);

  const effectiveLabId = labId || activeLabId || 'fuse_lab';
  const labConfig = LAB_XP_CONFIG[effectiveLabId] || { name: 'Protection Lab', shortName: 'Protection', standard: 'IEC' };
  const currentQ = questions[currentIndex];

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;
  const isAllAnswered = answeredCount === totalQuestions && totalQuestions > 0;
  const passed = isSubmitted && scorePercent >= 80;

  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <>
      {/* Floating Bottom Quiz Launcher Bar when Drawer is closed */}
      {!isDrawerOpen && (
        <div className="fixed bottom-14 md:bottom-3 left-1/2 -translate-x-1/2 z-40 px-3 w-full max-w-lg pointer-events-auto">
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => openQuiz(effectiveLabId)}
            className="w-full min-h-[52px] bg-gradient-to-r from-[#18233C] via-[#1E2E4E] to-[#18233C] border border-[#3E5280] hover:border-emerald-400/80 rounded-2xl shadow-2xl p-3 flex items-center justify-between text-white transition-all cursor-pointer backdrop-blur-md group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white flex items-center gap-1.5 leading-none">
                  <span>Take {labConfig.shortName} Quiz</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    10 MCQs
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 font-sans">
                  Score &ge; 80% to earn Certificate of Completion
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold font-mono group-hover:bg-emerald-500/20 transition-all">
              <span>Start</span>
              <ChevronUp className="w-4 h-4" />
            </div>
          </motion.button>
        </div>
      )}

      {/* Quiz Bottom Drawer / Full Sheet */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="w-full max-w-4xl mx-auto bg-[#0E1322] border-t sm:border border-[#283654] sm:rounded-t-3xl shadow-2xl flex flex-col max-h-[90vh] sm:max-h-[85vh] overflow-hidden"
            >
              {/* Drawer Drag Bar & Header */}
              <div className="px-4 sm:px-6 py-3.5 bg-[#141B2D] border-b border-[#212C46] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/40 flex items-center justify-center">
                    <Award className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                      {labConfig.name} &bull; MCQ Exam
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {labConfig.standard} Standard &bull; Pass Mark: 8/10 (80%)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={restartQuiz}
                    title="Restart Quiz with new random questions"
                    className="px-2.5 py-1.5 rounded-xl bg-[#1D273D] hover:bg-[#283552] text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Randomize</span>
                  </button>
                  <button
                    onClick={closeQuiz}
                    className="w-8 h-8 rounded-xl bg-[#1D273D] hover:bg-[#283552] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quiz Body Content */}
              <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col justify-between">
                {!isSubmitted ? (
                  <>
                    {/* Active Question Section */}
                    <div>
                      {/* Question Index Progress Pills */}
                      <div className="flex items-center gap-1.5 sm:gap-2 mb-4 overflow-x-auto pb-1 scrollbar-none">
                        {questions.map((q, idx) => {
                          const isAnswered = selectedAnswers[q.id] !== undefined;
                          const isCurrent = idx === currentIndex;
                          return (
                            <button
                              key={q.id || idx}
                              onClick={() => goToQuestion(idx)}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-mono text-xs font-bold transition-all shrink-0 flex items-center justify-center cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#5B8DEF] text-white ring-2 ring-blue-400 shadow-md'
                                  : isAnswered
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-[#161E31] text-slate-400 border border-[#263452] hover:border-slate-500'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      {/* Question Prompt */}
                      {currentQ && (
                        <div className="bg-[#13192B] p-4 sm:p-5 rounded-2xl border border-[#222E4A] mb-4">
                          <div className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                            <span>Question {currentIndex + 1} of {totalQuestions}</span>
                            <span className="text-slate-400 font-normal">Single Choice</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-bold text-white leading-relaxed">
                            {currentQ.question}
                          </h4>
                        </div>
                      )}

                      {/* Mobile-Friendly Big Tap Targets (56px minimum height) */}
                      {currentQ && (
                        <div className="space-y-2.5 sm:space-y-3">
                          {currentQ.options.map((opt, optIdx) => {
                            const isSelected = selectedAnswers[currentQ.id] === optIdx;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => selectAnswer(currentQ.id, optIdx)}
                                className={`w-full min-h-[56px] p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3.5 transition-all cursor-pointer select-none active:scale-[0.99] ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-blue-950/80 to-[#18233C] border-blue-400 ring-2 ring-blue-500/40 shadow-lg'
                                    : 'bg-[#121828] border-[#222D46] hover:bg-[#182136] hover:border-slate-500 text-slate-200'
                                }`}
                              >
                                <div className={`w-8 h-8 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-blue-500 text-white shadow-md'
                                    : 'bg-[#1C253B] text-slate-400 border border-[#2F3E61]'
                                }`}>
                                  {optionLetters[optIdx]}
                                </div>
                                <span className={`text-xs sm:text-sm font-medium leading-snug flex-1 ${
                                  isSelected ? 'text-white font-semibold' : 'text-slate-200'
                                }`}>
                                  {opt}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Footer Nav Controls */}
                    <div className="mt-6 pt-4 border-t border-[#1F2A44] flex items-center justify-between gap-3">
                      <button
                        onClick={prevQuestion}
                        disabled={currentIndex === 0}
                        className="min-h-[46px] px-4 rounded-xl bg-[#161F33] hover:bg-[#202C48] disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>

                      <div className="text-[11px] font-mono text-slate-400">
                        Answered: <span className="text-white font-bold">{answeredCount}</span>/{totalQuestions}
                      </div>

                      {currentIndex < totalQuestions - 1 ? (
                        <button
                          onClick={nextQuestion}
                          className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-blue-600 to-[#5B8DEF] hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                        >
                          <span>Next</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={submitQuiz}
                          disabled={!isAllAnswered}
                          className="min-h-[46px] px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-xs sm:text-sm flex items-center gap-2 transition-all shadow-xl shadow-emerald-950/60 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Submit Exam</span>
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  /* Quiz Result View */
                  <div className="flex flex-col gap-6">
                    {/* Score Hero Banner */}
                    <div className={`p-6 rounded-3xl border text-center relative overflow-hidden ${
                      passed
                        ? 'bg-gradient-to-b from-emerald-950/40 via-[#101E25] to-[#0D1520] border-emerald-500/60 shadow-2xl'
                        : 'bg-gradient-to-b from-rose-950/30 via-[#1C131F] to-[#0D1520] border-rose-500/50 shadow-xl'
                    }`}>
                      <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-black/40 border border-white/10 shadow-inner">
                        {passed ? (
                          <Award className="w-8 h-8 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-8 h-8 text-rose-400" />
                        )}
                      </div>

                      <h3 className="text-xl sm:text-2xl font-black text-white mb-1">
                        {passed ? '🎉 Congratulations! You Passed!' : 'Exam Needs Improvement'}
                      </h3>
                      
                      <div className="flex items-center justify-center gap-2 mt-2 font-mono">
                        <span className={`text-2xl sm:text-3xl font-black ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {scorePercent}%
                        </span>
                        <span className="text-slate-400 text-sm">
                          ({score} of {totalQuestions} correct)
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto mt-2 leading-relaxed">
                        {passed
                          ? `You have demonstrated mastery in ${labConfig.name} per ${labConfig.standard}. Your official certificate is ready.`
                          : `You scored below the 80% passing threshold (needed 8/10). Review the answer explanations below and retake the exam.`}
                      </p>

                      {/* Action Buttons */}
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        {passed && (
                          <button
                            onClick={openCertModal}
                            className="min-h-[48px] px-6 bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-amber-950/50 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                          >
                            <Award className="w-4 h-4" />
                            <span>View & Download Certificate</span>
                          </button>
                        )}
                        <button
                          onClick={restartQuiz}
                          className="min-h-[48px] px-5 bg-[#1C253B] hover:bg-[#26334F] text-slate-200 hover:text-white font-bold text-sm rounded-xl border border-[#32436B] flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Retake Quiz (New Questions)</span>
                        </button>
                      </div>
                    </div>

                    {/* Detailed Review of All Questions */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                        Detailed Answer Review & IEC Explanations
                      </h4>

                      {questions.map((q, qIdx) => {
                        const userAns = selectedAnswers[q.id];
                        const isCorrect = userAns === q.correct;
                        return (
                          <div
                            key={q.id || qIdx}
                            className={`p-4 rounded-2xl border text-left ${
                              isCorrect
                                ? 'bg-[#0F1C1B] border-emerald-500/40'
                                : 'bg-[#1C1217] border-rose-500/40'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="text-xs font-mono font-bold text-slate-400">
                                Question {qIdx + 1}
                              </span>
                              {isCorrect ? (
                                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                                  <CheckCircle2 className="w-3 h-3" /> Correct
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-rose-400 bg-rose-950 px-2 py-0.5 rounded-full border border-rose-800">
                                  <XCircle className="w-3 h-3" /> Incorrect
                                </span>
                              )}
                            </div>

                            <p className="text-xs sm:text-sm font-bold text-white mb-2.5">
                              {q.question}
                            </p>

                            <div className="space-y-1.5 text-xs">
                              {q.options.map((opt, oIdx) => {
                                const isUser = userAns === oIdx;
                                const isRight = q.correct === oIdx;
                                return (
                                  <div
                                    key={oIdx}
                                    className={`px-3 py-2 rounded-xl flex items-center justify-between gap-2 ${
                                      isRight
                                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40 font-semibold'
                                        : isUser && !isRight
                                        ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40 line-through'
                                        : 'bg-[#121828]/60 text-slate-400'
                                    }`}
                                  >
                                    <span>
                                      <strong>{optionLetters[oIdx]})</strong> {opt}
                                    </span>
                                    {isRight && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                    {isUser && !isRight && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                                  </div>
                                );
                              })}
                            </div>

                            {q.explanation && (
                              <div className="mt-3 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-300 font-sans leading-relaxed">
                                <strong className="text-blue-400 font-mono">Explanation: </strong>
                                {q.explanation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Certificate Modal when Passed */}
      <AnimatePresence>
        {showCertModal && (
          <CertificateModal onClose={useQuizStore.getState().closeCertModal} />
        )}
      </AnimatePresence>
    </>
  );
}
