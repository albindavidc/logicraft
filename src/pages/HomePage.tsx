import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, BookOpen, Brain, Target, Activity, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { TOPICS } from '../data/topics';
import { PROBLEMS } from '../data/problems';
import { useFilterStore } from '../store/useFilterStore';
import { cn } from '../utils/cn';
import type { Topic } from '../types';

const CATEGORY_ORDER: { category: Topic['category']; color: string; shortLabel: string }[] = [
  { category: 'Quantitative Aptitude', color: 'var(--accent-cyan)', shortLabel: 'Quant' },
  { category: 'Logical Reasoning', color: 'var(--accent-amber)', shortLabel: 'Logical' },
  { category: 'Verbal Ability', color: 'var(--accent-violet)', shortLabel: 'Verbal' },
];

function stripTopicNumber(name: string): string {
  return name.replace(/^\d+\.\s*/, '');
}

export default function HomePage() {
  const navigate = useNavigate();
  const {
    setCategoryFilter,
    setDifficultyFilter,
    setTopicFilter,
    setStatusFilter,
    setSearchQuery,
  } = useFilterStore();

  const problemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of PROBLEMS) {
      counts[p.topic] = (counts[p.topic] ?? 0) + 1;
    }
    return counts;
  }, []);

  const masterSections = useMemo(() => {
    return CATEGORY_ORDER.map(({ category, color }) => {
      const items = TOPICS.filter((t) => t.category === category).sort((a, b) => a.day - b.day);
      const minDay = items.length > 0 ? items[0].day : 0;
      const maxDay = items.length > 0 ? items[items.length - 1].day : 0;
      const pendingCount = items.filter((t) => (problemCounts[t.name] ?? 0) === 0).length;
      const totalQuestions = items.reduce((sum, t) => sum + (problemCounts[t.name] ?? 0), 0);
      const rangeLabel =
        items.length > 0
          ? `${String(minDay).padStart(2, '0')}–${String(maxDay).padStart(2, '0')}`
          : '';
      return {
        category,
        color,
        count: items.length,
        totalQuestions,
        pendingCount,
        rangeLabel,
        items,
      };
    });
  }, [problemCounts]);

  const totalPending = useMemo(
    () => TOPICS.filter((t) => (problemCounts[t.name] ?? 0) === 0).length,
    [problemCounts]
  );

  const handleOpenTopic = (topic: Topic) => {
    setCategoryFilter(topic.category);
    setTopicFilter(topic.name);
    setDifficultyFilter('All');
    setStatusFilter('All');
    setSearchQuery('');
    navigate('/problems');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring' as const, damping: 20 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-6xl mx-auto flex flex-col gap-12 pb-12"
    >
      {/* Hero Section */}
      <section className="relative pt-12 pb-8 flex flex-col items-center text-center">
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] font-medium text-sm border border-[var(--accent-violet)]/20 mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--accent-violet)] animate-pulse" />
          Updated: {TOPICS.length}-Module Master Curriculum
        </motion.div>

        <motion.h1
          variants={itemVariants}
          className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6"
        >
          Crack Aptitude. <br className="hidden md:block" />
          <span className="gradient-text">Land Your Dream Job.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          className="text-[var(--text-secondary)] text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Master quantitative, logical, and verbal reasoning with our structured {TOPICS.length}
          -module program. Stop guessing. Start solving.
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/topics"
            className="bg-white text-black font-semibold px-8 py-3.5 rounded-full hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            Start Bootcamp <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/problems"
            className="bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-white font-medium px-8 py-3.5 rounded-full hover:bg-white/5 transition-colors"
          >
            Solve {PROBLEMS.length} Problems
          </Link>
        </motion.div>
      </section>

      {/* Stats / Value Props */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          variants={itemVariants}
          className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-cyan)] transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-cyan)]/10 text-[var(--accent-cyan)] flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">Targeted Curriculum</h3>
          <p className="text-[var(--text-secondary)] text-sm">
            {TOPICS.length} sequentially numbered modules across Quantitative, Logical, and Verbal
            aptitude.
          </p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-violet)] transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] flex items-center justify-center">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            {PROBLEMS.length} Handcrafted Problems
          </h3>
          <p className="text-[var(--text-secondary)] text-sm">
            From easy warmups to hard interview problems, all with detailed step-by-step solutions.
          </p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="glass-card p-6 flex flex-col items-center text-center gap-4 hover:border-[var(--accent-green)] transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent-green)]/10 text-[var(--accent-green)] flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">Real-time Analytics</h3>
          <p className="text-[var(--text-secondary)] text-sm">
            Track your accuracy, streak, and visualize progress across every topic via your
            dashboard.
          </p>
        </motion.div>
      </section>

      {/* Master Curriculum Section */}
      <motion.section variants={itemVariants} className="mt-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-[var(--accent-cyan)]" />
              Complete Master List
            </h2>
            <p className="text-[var(--text-secondary)] mt-2">
              {TOPICS.length} properly numbered modules (01–{String(TOPICS.length).padStart(2, '0')}
              ) covering every core interview topic
              {totalPending > 0 ? ` · ${totalPending} awaiting question bank entries` : ''}.
            </p>
          </div>
          <Link
            to="/topics"
            className="text-sm font-medium bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-white px-5 py-2.5 rounded-full hover:bg-white/5 transition-colors flex items-center gap-2 shrink-0"
          >
            View Roadmaps <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {masterSections.map((section) => (
            <div key={section.category} className="glass-card flex flex-col overflow-hidden">
              <div
                className="p-5 border-b border-[var(--border-subtle)]"
                style={{
                  backgroundColor: `color-mix(in srgb, ${section.color} 10%, transparent)`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3
                      className="font-display font-bold text-lg leading-tight"
                      style={{ color: section.color }}
                    >
                      {section.category}
                    </h3>
                    <div className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                      Modules {section.rangeLabel} · {section.totalQuestions} Qs
                      {section.pendingCount > 0 && (
                        <span className="text-rose-400"> · {section.pendingCount} pending</span>
                      )}
                    </div>
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-bold font-mono tabular-nums shrink-0"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${section.color} 20%, transparent)`,
                      color: section.color,
                    }}
                  >
                    {section.count}
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 relative max-h-[420px] overflow-y-auto custom-scrollbar">
                <ul className="space-y-1.5">
                  {section.items.map((topic) => {
                    const qCount = problemCounts[topic.name] ?? 0;
                    const isPending = qCount === 0;
                    const cleanName = stripTopicNumber(topic.name);
                    const numLabel = String(topic.day).padStart(2, '0');

                    return (
                      <li key={topic.id}>
                        <button
                          type="button"
                          onClick={() => handleOpenTopic(topic)}
                          className={cn(
                            'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors border',
                            isPending
                              ? 'border-rose-500/35 bg-rose-500/[0.06] hover:bg-rose-500/[0.12] hover:border-rose-400/60'
                              : 'border-transparent hover:bg-white/[0.04]'
                          )}
                        >
                          {isPending ? (
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <CheckCircle2
                              className="w-4 h-4 shrink-0"
                              style={{ color: section.color, opacity: 0.75 }}
                            />
                          )}
                          <span
                            className={cn(
                              'font-mono text-[11px] tabular-nums shrink-0',
                              isPending ? 'text-rose-400/85' : 'text-slate-400'
                            )}
                          >
                            {numLabel}
                          </span>
                          <span
                            className={cn(
                              'text-sm truncate flex-1',
                              isPending ? 'text-rose-100' : 'text-[var(--text-secondary)]'
                            )}
                          >
                            {cleanName}
                          </span>
                          <span
                            className={cn(
                              'font-mono text-[10px] tabular-nums whitespace-nowrap shrink-0',
                              isPending ? 'text-rose-400' : 'text-slate-500'
                            )}
                          >
                            {isPending ? 'No Qs' : `${qCount} Qs`}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
