import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ORDERED_PROBLEMS, PROBLEMS, getProblemDisplayNumber } from '../data/problems';
import { TOPICS } from '../data/topics';
import { useUserStore } from '../store/useUserStore';
import { getProblemXp } from '../utils/xp';
import { ArrowLeft, Clock, Lightbulb, MessageSquare, BookOpen, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import { cn } from '../utils/cn';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

export default function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const problemId = parseInt(id || '0', 10);
  const problemIndex = ORDERED_PROBLEMS.findIndex(p => p.id === problemId);
  const problem = problemIndex >= 0 ? ORDERED_PROBLEMS[problemIndex] : undefined;
  const displayNumber = problem ? getProblemDisplayNumber(problem.id) : problemId;
  
  const { solvedProblems, attemptedProblems, markSolved } = useUserStore();
  const isSolved = solvedProblems.includes(problemId);
  
  const [activeTab, setActiveTab] = useState<'problem' | 'hints' | 'solution'>('problem');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);

  // Reset state when problem changes
  useEffect(() => {
    setSelectedOption(null);
    setHasSubmitted(isSolved);
    setActiveTab('problem');
    setHintsRevealed(0);
  }, [problemId, isSolved]);

  if (!problem) {
    return <div className="text-white p-8">Problem not found.</div>;
  }

  const handleSubmit = () => {
    if (selectedOption === null) return;
    
    setHasSubmitted(true);
    const isCorrect = selectedOption === problem.correctAnswer;
    
    const topicObj = TOPICS.find(t => t.name === problem.topic);
    const topicTotal = PROBLEMS.filter(p => p.topic === problem.topic).length || 1;
    const isFirstAttempt = !attemptedProblems.includes(problem.id);
    const wasAlreadySolved = solvedProblems.includes(problem.id);
    const reward = getProblemXp(problem.difficulty, isFirstAttempt);
    // Call zustand store
    markSolved(problem.id, isCorrect, topicObj?.id ?? problem.topic, topicTotal, reward.total);
    
    if (isCorrect) {
      if (!wasAlreadySolved) {
        if (reward.bonus > 0) {
          toast.success(`+${reward.total} XP (${reward.base} + ${reward.bonus} 1st try)!`, { icon: '⚡' });
        } else {
          toast.success(`+${reward.total} XP! Brilliant job.`, { icon: '⚡' });
        }
      } else {
        toast.success('Correct!');
      }
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00D4FF', '#7C3AED', '#10B981']
      });
    } else {
      toast.error('Not quite right. Check the solution.');
    }
  };

  const navToRelativeProblem = (offset: number) => {
    const currentIndex = ORDERED_PROBLEMS.findIndex(p => p.id === problemId);
    if (currentIndex + offset >= 0 && currentIndex + offset < ORDERED_PROBLEMS.length) {
      navigate(`/problems/${ORDERED_PROBLEMS[currentIndex + offset].id}`);
    }
  };

  const diffColor = 
    problem.difficulty === 'Easy' ? 'text-[var(--accent-green)] border-[var(--accent-green)]/20 bg-[var(--accent-green)]/10' :
    problem.difficulty === 'Medium' ? 'text-[var(--accent-amber)] border-[var(--accent-amber)]/20 bg-[var(--accent-amber)]/10' :
    'text-[var(--accent-rose)] border-[var(--accent-rose)]/20 bg-[var(--accent-rose)]/10';

  return (
    <div className="flex flex-col md:flex-row h-full w-full gap-4 pb-16 md:pb-0 relative">
      
      {/* Left Pane - Content */}
      <div className="w-full md:w-[45%] flex flex-col h-[60vh] md:h-full glass-card overflow-hidden border border-[var(--border-subtle)] rounded-xl">
        {/* Top Tab Bar */}
        <div className="flex items-center gap-2 px-2 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] overflow-x-auto hide-scrollbar">
          <button onClick={() => navigate('/problems')} className="p-2 text-[var(--text-muted)] hover:text-white transition-colors mr-2">
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          {(['problem', 'hints', 'solution'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-3 text-sm font-medium capitalize relative flex items-center gap-2 transition-colors",
                activeTab === tab ? "text-[var(--accent-cyan)]" : "text-[var(--text-secondary)] hover:text-white"
              )}
            >
              {tab === 'problem' && <BookOpen className="w-4 h-4" />}
              {tab === 'hints' && <Lightbulb className="w-4 h-4" />}
              {tab === 'solution' && <MessageSquare className="w-4 h-4" />}
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="activeTabBadge" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent-cyan)]" />
              )}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 prose prose-invert prose-p:leading-relaxed prose-pre:bg-[var(--bg-secondary)] max-w-none">
          {activeTab === 'problem' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold font-display text-white">{displayNumber}. {problem.title}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={cn("px-2.5 py-1 rounded-full border", diffColor)}>
                  {problem.difficulty}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                  {problem.topic}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-mono">
                  Day {problem.dayNumber}
                </span>
              </div>
              
              <div className="mt-8 text-sm md:text-base text-[var(--text-primary)]">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {problem.statement}
                </ReactMarkdown>
              </div>

              {problem.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {problem.tags.map(tag => (
                      <span key={tag} className="text-[var(--text-muted)] bg-[var(--bg-secondary)] px-2 py-1 rounded">#{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'hints' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {problem.hints.map((hint, i) => (
                <div key={i} className="mb-4">
                  {i <= hintsRevealed ? (
                    <div className="p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm shadow-inner">
                      <strong className="text-[var(--accent-amber)] block mb-1 font-display">Hint {i + 1}</strong>
                      <ReactMarkdown>{hint}</ReactMarkdown>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setHintsRevealed(i)}
                      className="w-full p-4 rounded-lg bg-[var(--bg-secondary)]/50 border border-[var(--border-subtle)] text-[var(--text-muted)] text-sm flex items-center justify-center gap-2 hover:bg-[var(--bg-secondary)] hover:text-white transition-colors border-dashed"
                    >
                      <Lightbulb className="w-4 h-4" /> Reveal Hint {i + 1}
                    </button>
                  )}
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'solution' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {!isSolved && !hasSubmitted ? (
                <div className="p-8 text-center bg-[var(--bg-secondary)] rounded-xl border border-[var(--border-subtle)] flex flex-col items-center gap-4">
                  <Clock className="w-8 h-8 text-[var(--text-muted)]" />
                  <p className="text-[var(--text-secondary)] text-sm">Attempt the problem before viewing the solution to maximize your learning!</p>
                  <button 
                    onClick={() => setHasSubmitted(true)}
                    className="text-[var(--accent-cyan)] text-sm hover:underline"
                  >
                    Reveal anyway
                  </button>
                </div>
              ) : (
                <div className="p-5 rounded-xl border border-[var(--accent-green)]/20 bg-[var(--accent-green)]/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--accent-green)]/10 blur-2xl rounded-full"></div>
                  <h3 className="font-display text-[var(--accent-green)] font-semibold mb-4 text-base">Step-by-step Solution</h3>
                  <div className="text-sm md:text-base leading-relaxed text-[var(--text-primary)]">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {problem.explanation}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Right Pane - Interactive / Workspace */}
      <div className="w-full md:w-[55%] flex flex-col h-auto md:h-full gap-4">
        
        {/* Solution Input Card */}
        <div className="flex-1 glass-card p-6 flex flex-col rounded-xl border border-[var(--border-subtle)] overflow-y-auto">
          <h3 className="font-display text-white font-medium mb-6">Select your answer</h3>
          
          <div className="space-y-3 flex-1">
            {problem.options.map((opt, i) => {
              const isSelected = selectedOption === i;
              let stateClass = "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]";
              
              if (isSelected && !hasSubmitted) {
                stateClass = "border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/10 text-white shadow-[0_0_15px_rgba(0,212,255,0.1)]";
              } else if (hasSubmitted) {
                if (i === problem.correctAnswer) {
                  stateClass = "border-[var(--accent-green)] bg-[var(--accent-green)]/10 text-white font-medium shadow-[0_0_15px_rgba(16,185,129,0.2)]";
                } else if (isSelected && i !== problem.correctAnswer) {
                  stateClass = "border-[var(--accent-rose)] bg-[var(--accent-rose)]/10 text-[var(--accent-rose)] overflow-hidden shake-animation";
                } else {
                  stateClass = "border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 text-[var(--text-muted)] opacity-50";
                }
              }

              const Prefix = String.fromCharCode(65 + i); // A, B, C, D
            
              return (
                <button
                  key={i}
                  disabled={hasSubmitted && isSolved}
                  onClick={() => !hasSubmitted && setSelectedOption(i)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 relative",
                    stateClass
                  )}
                >
                  <div className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-lg text-sm font-mono border",
                    isSelected || (hasSubmitted && i === problem.correctAnswer) ? "border-current/50 bg-current/10" : "border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                  )}>
                    {hasSubmitted && i === problem.correctAnswer ? <CheckCircle2 className="w-5 h-5" /> : Prefix}
                  </div>
                  <span className="flex-1 text-sm md:text-base">
                    {/* Render option safely in case it contains simple math, avoiding markdown conflict internally */}
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={{p: ({node, ...props}) => <span {...props} />}}>
                      {opt}
                    </ReactMarkdown>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between pt-6 border-t border-[var(--border-subtle)]">
            <button 
              onClick={() => setSelectedOption(null)}
              disabled={hasSubmitted}
              className="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white transition-colors disabled:opacity-50"
            >
              Clear Selection
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedOption === null || (hasSubmitted && isSolved)}
              className="bg-[var(--accent-cyan)] text-black px-8 py-2.5 rounded-full font-medium active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(0,212,255,0.3)] shadow-[0_0_10px_rgba(0,212,255,0.1)]"
            >
              {hasSubmitted && !isSolved ? "Try Again" : "Submit Answer"}
            </button>
          </div>
        </div>

        {/* Bottom Nav */}
        <div className="h-16 glass-card rounded-xl px-4 flex items-center justify-between border border-[var(--border-subtle)] shrink-0">
          <button 
            onClick={() => navToRelativeProblem(-1)}
            className="flex items-center gap-2 p-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <div className="text-xs font-mono text-[var(--text-muted)]">
            {problemIndex + 1} / {ORDERED_PROBLEMS.length}
          </div>
          <button 
            onClick={() => navToRelativeProblem(1)}
            className="flex items-center gap-2 p-2 text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
