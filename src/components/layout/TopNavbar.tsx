import { Search, Flame, Zap, Bell, Code2 } from 'lucide-react';
import { useUserStore } from '../../store/useUserStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { signInWithGoogle, signOutUser } from '../../lib/firebase';

export default function TopNavbar() {
  const { streak, xp, authUser } = useUserStore();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="h-16 px-4 md:px-8 flex items-center justify-between border-b border-white/5 bg-[var(--bg-primary)]/50 backdrop-blur-sm sticky top-0 z-10 w-full">
      {/* Mobile Brand (hidden on large screens) */}
      <div className="flex md:hidden items-center gap-2 text-[var(--accent-cyan)]">
        <Code2 className="w-8 h-8 stroke-[2.5]" />
        <span className="font-display font-bold text-lg text-white">Logi<span className="text-[var(--accent-cyan)] neon-cyan-text">Craft</span></span>
      </div>

      <div className="hidden md:flex items-center min-w-[300px]">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input 
            type="text" 
            placeholder="Search problems, topics..." 
            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[var(--accent-cyan)] transition-colors text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6 ml-auto">
        <div className="flex items-center gap-2 px-3 py-1 bg-[#1A1F2E] rounded-full border border-white/10">
          <span className="text-[#00D4FF] font-bold">⚡</span>
          <span className="text-sm font-medium text-white">{xp.toLocaleString()} XP</span>
        </div>

        <div className="flex items-center gap-3 ml-2">
          {authUser ? (
            <>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white max-w-[120px] truncate">{authUser.displayName || 'Learner'}</p>
                <button onClick={signOutUser} className="text-[10px] text-slate-500 uppercase hover:text-white transition-colors">Sign Out</button>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-[var(--accent-violet)] bg-slate-800 flex items-center justify-center text-xs font-bold text-white overflow-hidden">
                {authUser.photoURL ? <img src={authUser.photoURL} alt="Avatar" className="w-full h-full object-cover" /> : (authUser.displayName || 'U')[0].toUpperCase()}
              </div>
            </>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="px-4 py-2 bg-[var(--accent-cyan)]/20 hover:bg-[var(--accent-cyan)]/30 text-[var(--accent-cyan)] text-sm font-medium rounded-lg transition-colors border border-[var(--accent-cyan)]/30"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
