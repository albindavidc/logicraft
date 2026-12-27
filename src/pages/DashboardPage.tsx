import { motion } from 'framer-motion';
import { useUserStore } from '../store/useUserStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Flame, CheckCircle, Zap, Target } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { PROBLEMS } from '../data/problems';

export default function DashboardPage() {
  const { streak, xp, accuracy, solvedProblems, solvedCount } = useUserStore();
  const totalSolved = Math.max(solvedProblems.length, solvedCount);

  const solvedSet = new Set(solvedProblems);
  const problemStats = PROBLEMS.reduce<Record<string, { total: number; solved: number }>>((acc, p) => {
    const entry = acc[p.topic] ?? { total: 0, solved: 0 };
    entry.total += 1;
    if (solvedSet.has(p.id)) entry.solved += 1;
    acc[p.topic] = entry;
    return acc;
  }, {});

  const totalTopicsCompleted = TOPICS.filter((t) => {
    const s = problemStats[t.name];
    return s && s.total > 0 && s.solved === s.total;
  }).length;

  // Simple stub data for charts if no activity
  const chartData = [
    { name: 'Mon', solved: 2 },
    { name: 'Tue', solved: 5 },
    { name: 'Wed', solved: 3 },
    { name: 'Thu', solved: 7 },
    { name: 'Fri', solved: 4 },
    { name: 'Sat', solved: 1 },
    { name: 'Sun', solved: 8 },
  ];

  const pieData = [
    { name: 'Easy', value: 45, color: '#10B981' },
    { name: 'Medium', value: 35, color: '#F59E0B' },
    { name: 'Hard', value: 20, color: '#F43F5E' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto space-y-6 pb-12"
    >
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-display text-3xl font-bold text-white">Your Dashboard</h1>
      </div>

      {/* Top 4 Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass-card p-5 border-l-4 border-l-[var(--accent-cyan)]">
          <p className="text-xs text-[var(--text-secondary)] font-semibold mb-1 uppercase tracking-wider">Solved</p>
          <div className="flex items-end gap-2">
            <h2 className="text-3xl font-display font-bold text-white">{totalSolved}</h2>
            <p className="text-xs text-[var(--text-muted)] mb-1.5">/ {PROBLEMS.length}</p>
          </div>
          <div className="mt-3 h-1 w-full bg-[var(--bg-secondary)] rounded-full">
            <div className="h-1 bg-[var(--accent-cyan)] rounded-full" style={{ width: `${PROBLEMS.length > 0 ? Math.min(100, (totalSolved / PROBLEMS.length) * 100) : 0}%` }}></div>
          </div>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="glass-card p-5 border-l-4 border-l-[var(--accent-violet)]">
          <p className="text-xs text-[var(--text-secondary)] font-semibold mb-1 uppercase tracking-wider">Accuracy</p>
          <h2 className="text-3xl font-display font-bold neon-violet-text">{accuracy}%</h2>
          <p className="text-[10px] text-[var(--text-muted)] mt-1 tracking-wide">Overall Correctness</p>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="glass-card p-5 border-l-4 border-l-[var(--accent-amber)]">
          <p className="text-xs text-[var(--text-secondary)] font-semibold mb-1 uppercase tracking-wider">Streak</p>
          <h2 className="text-3xl font-display font-bold text-white">{streak} Days</h2>
          <p className="text-[10px] text-orange-500 mt-1 font-medium flex items-center gap-1"><Flame className="w-3 h-3" /> Keep it going!</p>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card p-5 border-l-4 border-l-[var(--accent-green)]">
          <p className="text-xs text-[var(--text-secondary)] font-semibold mb-1 uppercase tracking-wider">Total XP</p>
          <h2 className="text-3xl font-display font-bold text-white">{xp}</h2>
          <p className="text-[10px] text-[var(--accent-green)] mt-1 font-medium flex items-center gap-1"><Zap className="w-3 h-3" /> Top 5% Global</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart - Activity */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col">
          <h3 className="text-lg font-display font-semibold text-white mb-6">Activity (This Week)</h3>
          <div className="flex-1 min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)', fontSize: 12}} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)', fontSize: 12}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                    contentStyle={{backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px'}}
                    itemStyle={{color: 'var(--text-primary)'}}
                  />
                  <Bar dataKey="solved" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={'var(--accent-cyan)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart - Breakdown */}
        <div className="glass-card p-6 flex flex-col items-center">
          <h3 className="text-lg font-display font-semibold text-white mb-2 w-full text-left">Difficulty Breakdown</h3>
          <div className="flex-1 w-full flex items-center justify-center min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                    contentStyle={{backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '8px', color: '#fff'}}
                  />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="w-full space-y-3 mt-4">
            {pieData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></span>
                  <span className="text-[var(--text-secondary)]">{d.name}</span>
                </div>
                <span className="font-mono text-white">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Progress Recap */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-display font-semibold text-white">Curriculum Progress</h3>
          <span className="text-sm font-mono text-[var(--accent-cyan)]">{totalTopicsCompleted} / {TOPICS.length} Modules</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-6">
           {TOPICS.map(topic => {
              const stats = problemStats[topic.name];
              const total = stats?.total ?? 0;
              const solved = stats?.solved ?? 0;
              const isPending = total === 0;
              const prog = total > 0 ? Math.round((solved / total) * 100) : 0;
              const numLabel = String(topic.day).padStart(2, '0');
              const cleanName = topic.name.replace(/^\d+\.\s*/, '');
              return (
                <div
                  key={topic.id}
                  className={isPending ? 'space-y-2 rounded-lg border border-rose-500/40 bg-rose-500/[0.06] px-3 py-2 -mx-3 -my-2' : 'space-y-2'}
                >
                  <div className="flex justify-between items-center gap-2 text-sm">
                    <span className={isPending ? 'text-rose-200 truncate flex items-center gap-1.5' : 'text-[var(--text-secondary)] truncate flex items-center gap-1.5'}>
                      <span className={isPending ? 'font-mono text-[11px] text-rose-400/85 tabular-nums shrink-0' : 'font-mono text-[11px] text-slate-500 tabular-nums shrink-0'}>
                        {numLabel}
                      </span>
                      <span className="truncate">{cleanName}</span>
                    </span>
                    <span className={isPending ? 'text-rose-400 font-mono text-xs shrink-0' : 'text-[var(--text-muted)] font-mono text-xs shrink-0 tabular-nums'}>
                      {isPending ? 'No Qs' : `${prog}%`}
                    </span>
                  </div>
                  {isPending ? (
                    <div className="h-1 w-full rounded-full border border-dashed border-rose-500/40 bg-rose-500/10" />
                  ) : (
                    <div className="h-1 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--accent-violet)] rounded-full transition-all duration-300" style={{width: `${prog}%`}}></div>
                    </div>
                  )}
                </div>
              );
           })}
        </div>
      </div>

    </motion.div>
  );
}
