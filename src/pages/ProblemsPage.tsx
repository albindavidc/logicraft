import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useFilterStore } from '../store/useFilterStore';
import { useUserStore } from '../store/useUserStore';
import { PROBLEMS } from '../data/problems';
import { TOPICS } from '../data/topics';
import { AlertCircle, Search, Filter, CheckCircle2, Circle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../utils/cn';

export default function ProblemsPage() {
  const { 
    searchQuery, setSearchQuery, 
    difficultyFilter, setDifficultyFilter,
    topicFilter, setTopicFilter,
    categoryFilter, setCategoryFilter,
    statusFilter, setStatusFilter
  } = useFilterStore();
  
  const { solvedProblems } = useUserStore();
  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<number | 'All'>(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, difficultyFilter, topicFilter, categoryFilter, statusFilter, itemsPerPage]);

  const filteredProblems = PROBLEMS.filter(p => {
    // Search
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    // Difficulty
    if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
    
    // Category
    if (categoryFilter !== 'All') {
      const topicObj = TOPICS.find(t => t.name === p.topic);
      if (topicObj && topicObj.category !== categoryFilter) return false;
    }
    
    // Topic
    if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
    
    // Status
    const isSolved = solvedProblems.includes(p.id);
    if (statusFilter === 'Solved' && !isSolved) return false;
    if (statusFilter === 'Unsolved' && isSolved) return false;
    
    return true;
  });

  const totalItems = filteredProblems.length;
  const totalPages = itemsPerPage === 'All' ? 1 : Math.ceil(totalItems / itemsPerPage);

  const topicCounts = PROBLEMS.reduce<Record<string, number>>((acc, p) => {
    acc[p.topic] = (acc[p.topic] ?? 0) + 1;
    return acc;
  }, {});
  const isSelectedTopicPending = topicFilter !== 'All' && (topicCounts[topicFilter] ?? 0) === 0;

  const paginatedProblems = itemsPerPage === 'All' 
    ? filteredProblems 
    : filteredProblems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto flex flex-col md:flex-row gap-6 pb-12"
    >
      {/* Left Sidebar Filters */}
      <aside className="w-full md:w-64 flex-shrink-0 space-y-6">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 font-display font-semibold mb-4 text-white">
            <Filter className="w-5 h-5" /> Filters
          </div>
          
          {/* Search */}
          <div className="mb-6">
            <label className="text-xs text-[var(--text-muted)] font-medium mb-1.5 block uppercase tracking-wider">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input 
                type="text" 
                placeholder="Problem name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-[var(--accent-cyan)] outline-none"
              />
            </div>
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className="text-xs text-[var(--text-muted)] font-medium mb-2 block uppercase tracking-wider">Category</label>
            <select 
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setTopicFilter('All'); // Reset topic when category changes
              }}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1 rounded-lg px-3 py-2 text-sm text-white focus:border-[var(--accent-cyan)] outline-none appearance-none cursor-pointer"
            >
              <option value="All" className="bg-[var(--bg-primary)] text-white">All Categories</option>
              <option value="Quantitative Aptitude" className="bg-[var(--bg-primary)] text-white">Quantitative Aptitude</option>
              <option value="Logical Reasoning" className="bg-[var(--bg-primary)] text-white">Logical Reasoning</option>
              <option value="Verbal Ability" className="bg-[var(--bg-primary)] text-white">Verbal Ability</option>
            </select>
          </div>

          {/* Difficulty */}
          <div className="mb-6">
            <label className="text-xs text-[var(--text-muted)] font-medium mb-2 block uppercase tracking-wider">Difficulty</label>
            <div className="flex flex-wrap gap-2">
              {['All', 'Easy', 'Medium', 'Hard'].map(diff => (
                <button
                  key={diff}
                  onClick={() => setDifficultyFilter(diff)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                    difficultyFilter === diff 
                      ? "bg-[var(--accent-cyan)]/20 border-[var(--accent-cyan)] text-[var(--accent-cyan)]"
                      : "bg-[var(--bg-secondary)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white"
                  )}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="mb-6">
            <label className="text-xs text-[var(--text-muted)] font-medium mb-2 block uppercase tracking-wider">Status</label>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1 rounded-lg px-3 py-2 text-sm text-white focus:border-[var(--accent-cyan)] outline-none appearance-none cursor-pointer"
            >
              <option value="All" className="bg-[var(--bg-primary)] text-white">All</option>
              <option value="Solved" className="bg-[var(--bg-primary)] text-white">Solved</option>
              <option value="Unsolved" className="bg-[var(--bg-primary)] text-white">Unsolved</option>
            </select>
          </div>

          {/* Topic */}
          <div>
            <label className="text-xs text-[var(--text-muted)] font-medium mb-2 block uppercase tracking-wider">Topic</label>
            <select 
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] space-y-1 rounded-lg px-3 py-2 text-sm text-white focus:border-[var(--accent-cyan)] outline-none appearance-none cursor-pointer"
            >
              <option value="All" className="bg-[var(--bg-primary)] text-white">All Topics ({PROBLEMS.length})</option>
              {TOPICS.filter(t => categoryFilter === 'All' || t.category === categoryFilter).map(t => {
                const count = topicCounts[t.name] ?? 0;
                const isPending = count === 0;
                return (
                  <option
                    key={t.id}
                    value={t.name}
                    className={cn(
                      'bg-[var(--bg-primary)]',
                      isPending ? 'text-rose-400' : 'text-white'
                    )}
                  >
                    {isPending ? `${t.name} (0)` : `${t.name} (${count})`}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </aside>

      {/* Main Problem List */}
      <main className="flex-1 glass-card overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="font-mono font-semibold text-white tabular-nums">{totalItems}</span>
            <span className="text-slate-400">
              {totalItems === 1 ? 'problem' : 'problems'}
              {totalItems !== PROBLEMS.length ? ` of ${PROBLEMS.length}` : ' total'}
            </span>
          </div>
          {topicFilter !== 'All' && (
            <button
              type="button"
              onClick={() => setTopicFilter('All')}
              className="font-mono text-[11px] text-[var(--accent-cyan)] hover:underline"
            >
              {topicFilter} ×
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-sm">
                <th className="font-medium p-4 py-3 w-12 text-center">Status</th>
                <th className="font-medium p-4 py-3 min-w-[250px]">Title</th>
                <th className="font-medium p-4 py-3">Topic</th>
                <th className="font-medium p-4 py-3">Difficulty</th>
                <th className="font-medium p-4 py-3 text-right">Acceptance</th>
              </tr>
            </thead>
            <tbody className="bg-transparent">
              {paginatedProblems.map((problem, i) => {
                const isSolved = solvedProblems.includes(problem.id);
                const diffColor = 
                  problem.difficulty === 'Easy' ? 'text-[var(--accent-green)]' :
                  problem.difficulty === 'Medium' ? 'text-[var(--accent-amber)]' :
                  'text-[var(--accent-rose)]';

                return (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    key={problem.id} 
                    onClick={() => navigate(`/problems/${problem.id}`)}
                    className="border-b border-[var(--border-subtle)] hover:bg-white/[0.02] cursor-pointer group transition-colors"
                  >
                    <td className="p-4 text-center">
                      {isSolved ? (
                        <CheckCircle2 className="w-5 h-5 text-[var(--accent-green)] mx-auto" />
                      ) : (
                        <Circle className="w-5 h-5 text-[var(--text-muted)] group-hover:text-white/30 mx-auto transition-colors" />
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-white group-hover:text-[var(--accent-cyan)] transition-colors">
                        {problem.id}. {problem.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-1 font-mono">
                        Day {problem.dayNumber}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-[var(--bg-secondary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                        {problem.topic}
                      </span>
                    </td>
                    <td className={cn("p-4 font-medium text-sm", diffColor)}>
                      {problem.difficulty}
                    </td>
                    <td className="p-4 text-right text-sm text-[var(--text-secondary)] font-mono">
                      {problem.acceptanceRate}%
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          
          {filteredProblems.length === 0 && (
            isSelectedTopicPending ? (
              <div className="p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1 max-w-md">
                  <h3 className="font-display text-base font-semibold text-white">
                    {topicFilter}
                  </h3>
                  <p className="text-sm text-rose-300/90">
                    Questions for this topic have not been added to the question bank yet.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/topics')}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs font-medium text-rose-300 hover:bg-rose-500/25 transition-colors"
                  >
                    Back to Curriculum
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopicFilter('All')}
                    className="px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    View All Problems
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-[var(--text-muted)]">
                No problems found matching your filters.
              </div>
            )
          )}
        </div>

        {/* Pagination Controls */}
        {filteredProblems.length > 0 && (
          <div className="p-4 border-t border-[var(--border-subtle)] flex flex-col md:flex-row items-center justify-between gap-4 bg-[var(--bg-secondary)]/50">
            <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <span>Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                className="bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded px-2 py-1 outline-none focus:border-[var(--accent-cyan)] text-white cursor-pointer"
              >
                <option value={10} className="bg-[var(--bg-primary)] text-white">10</option>
                <option value={20} className="bg-[var(--bg-primary)] text-white">20</option>
                <option value={50} className="bg-[var(--bg-primary)] text-white">50</option>
                <option value={100} className="bg-[var(--bg-primary)] text-white">100</option>
                <option value="All" className="bg-[var(--bg-primary)] text-white">All</option>
              </select>
              <span className="ml-2 hidden sm:inline">
                Showing {itemsPerPage === 'All' ? 1 : Math.min((currentPage - 1) * (itemsPerPage as number) + 1, totalItems)} to {itemsPerPage === 'All' ? totalItems : Math.min(currentPage * (itemsPerPage as number), totalItems)} of {totalItems}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1 || itemsPerPage === 'All'}
                className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1 || itemsPerPage === 'All'}
                className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="px-3 text-sm font-medium text-white">
                Page {itemsPerPage === 'All' ? 1 : currentPage} of {totalPages}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || itemsPerPage === 'All'}
                className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages || itemsPerPage === 'All'}
                className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </motion.div>
  );
}
