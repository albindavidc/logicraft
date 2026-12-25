import { motion } from 'framer-motion';
import { useUserStore } from '../store/useUserStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Flame, CheckCircle, Zap, Target } from 'lucide-react';
import { TOPICS } from '../data/topics';
import { PROBLEMS } from '../data/problems';

export default function DashboardPage() {
  const { streak, xp, accuracy, solvedProblems, activityLog, topicProgress } = useUserStore();

  const totalTopicsCompleted = Object.values(topicProgress).filter(p => p === 100).length;
  const problemCounts = PROBLEMS.reduce<Record<string, number>>((acc, p) => {
    acc[p.topic] = (acc[p.topic] ?? 0) + 1;
    return acc;
  }, {});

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
            <h2 className="text-3xl font-display font-bold text-white">{solvedProblems.length}</h2>
            <p className="text-xs text-[var(--text-muted)] mb-1.5">/ 450</p>
          </div>
          <div className="mt-3 h-1 w-full bg-[var(--bg-secondary)] rounded-full">
            <div className="h-1 bg-[var(--accent-cyan)] rounded-full" style={{ width: `${Math.min(100, (solvedProblems.length / 450) * 100)}%` }}></div>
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
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8">
           {TOPICS.map(topic => {
              const prog = topicProgress[topic.id] || 0;
              const isPending = (problemCounts[topic.name] ?? 0) === 0;
              return (
                <div
                  key={topic.id}
                  className={isPending ? 'space-y-2 rounded-lg border border-rose-500/40 bg-rose-500/[0.06] px-3 py-2 -mx-3 -my-2' : 'space-y-2'}
                >
                  <div className="flex justify-between text-sm">
                    <span className={isPending ? 'text-rose-200 truncate pr-2 max-w-[75%]' : 'text-[var(--text-secondary)] truncate pr-2 max-w-[80%]'}>
                      {topic.name}
                    </span>
                    <span className={isPending ? 'text-rose-400 font-mono text-xs self-center' : 'text-[var(--text-muted)] font-mono'}>
                      {isPending ? 'No Qs' : `${prog}%`}
                    </span>
                  </div>
                  {isPending ? (
                    <div className="h-1 w-full rounded-full border border-dashed border-rose-500/40 bg-rose-500/10" />
                  ) : (
                    <div className="h-1 w-full bg-[var(--bg-secondary)] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--accent-violet)] rounded-full" style={{width: `${prog}%`}}></div>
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
