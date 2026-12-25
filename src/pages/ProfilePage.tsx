import { motion } from 'framer-motion';
import { useUserStore } from '../store/useUserStore';

export default function ProfilePage() {
  const { xp, streak, solvedProblems } = useUserStore();

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="glass-card p-8 rounded-2xl border border-[var(--border-subtle)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent-violet)]/10 blur-3xl rounded-full"></div>
        
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[var(--accent-cyan)] to-[var(--accent-violet)] p-1">
            <div className="w-full h-full rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-2xl font-bold text-white">
              AD
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-1">Albin David</h1>
            <p className="text-[var(--text-secondary)]">Aspiring Logic Master</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6 mt-10 relative z-10">
           <div className="bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border-subtle)] text-center">
             <div className="text-[var(--text-muted)] text-sm mb-1 uppercase tracking-wider font-medium">Total XP</div>
             <div className="text-2xl font-mono text-[var(--accent-cyan)]">{xp}</div>
           </div>
           <div className="bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border-subtle)] text-center">
             <div className="text-[var(--text-muted)] text-sm mb-1 uppercase tracking-wider font-medium">Streak</div>
             <div className="text-2xl font-mono text-orange-500">{streak} 🔥</div>
           </div>
           <div className="bg-[var(--bg-secondary)] p-4 rounded-xl border border-[var(--border-subtle)] text-center">
             <div className="text-[var(--text-muted)] text-sm mb-1 uppercase tracking-wider font-medium">Solved</div>
             <div className="text-2xl font-mono text-[var(--accent-green)]">{solvedProblems.length}</div>
           </div>
        </div>
      </div>
    </div>
  );
}
