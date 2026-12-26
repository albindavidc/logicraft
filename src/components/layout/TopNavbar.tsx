import { useEffect, useState } from 'react';
import { Search, Flame, Code2, Sigma } from 'lucide-react';
import { useUserStore } from '../../store/useUserStore';
import { Link } from 'react-router-dom';
import { signInWithGoogle, signOutUser } from '../../lib/firebase';
import { getActiveUsername } from '../../utils/streak';

export default function TopNavbar() {
  const { streak, xp, authUser, username } = useUserStore();
  const activeUsername = getActiveUsername(authUser, username);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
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

      <div className="flex items-center gap-3 md:gap-5 ml-auto">
        <Link
          to="/formulas"
          aria-label="Formula Cheat Sheet"
          title="Formula Cheat Sheet"
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1A1F2E] hover:bg-[#23293d] border border-white/10 text-[#00D4FF] transition-colors"
        >
          <Sigma className="w-4 h-4" />
        </Link>
        {activeUsername ? (
          <Link
            to={`/${activeUsername}`}
            title="View streak heatmap"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#1A1F2E] hover:bg-[#23293d] rounded-full border border-white/10 transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-sm font-mono font-medium text-white tabular-nums">{streak}d</span>
          </Link>
        ) : (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#1A1F2E] rounded-full border border-white/10">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-sm font-mono font-medium text-white tabular-nums">{streak}d</span>
          </div>
        )}

        <div className="flex items-center gap-2 px-3 py-1 bg-[#1A1F2E] rounded-full border border-white/10">
          <span className="text-[#00D4FF] font-bold">⚡</span>
          <span className="text-sm font-medium text-white">{xp.toLocaleString()} XP</span>
        </div>

        <div className="flex items-center gap-3 ml-1 pl-3 border-l border-white/10">
          {authUser && activeUsername ? (
            <>
              <div className="text-right hidden sm:block">
                <Link
                  to={`/${activeUsername}`}
                  className="block text-sm font-bold text-white leading-tight max-w-[140px] truncate hover:text-[var(--accent-cyan)] transition-colors"
                >
                  {authUser.displayName || 'Learner'}
                </Link>
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-medium tracking-wide ${
                      isOnline ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                    aria-live="polite"
                  >
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                      {isOnline && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                          isOnline ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                    </span>
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                  <span className="text-slate-600 text-[10px]" aria-hidden="true">·</span>
                  <button
                    onClick={signOutUser}
                    className="text-[10px] text-slate-400 uppercase tracking-wide hover:text-white transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
              <div className="relative shrink-0">
                <Link
                  to={`/${activeUsername}`}
                  aria-label="Open profile"
                  className="w-10 h-10 rounded-full border-2 border-[var(--accent-violet)] bg-slate-800 flex items-center justify-center text-xs font-bold text-white overflow-hidden hover:border-[var(--accent-cyan)] transition-colors"
                >
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={authUser.displayName || 'Avatar'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (authUser.displayName || 'U')[0].toUpperCase()
                  )}
                </Link>
                <span
                  title={isOnline ? 'Online' : 'Offline'}
                  aria-label={isOnline ? 'Status: Online' : 'Status: Offline'}
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[var(--bg-primary)] ${
                    isOnline
                      ? 'bg-[var(--accent-green)] shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                      : 'bg-[var(--accent-rose)] shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                  }`}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <span
                title={isOnline ? 'Online' : 'Offline'}
                aria-live="polite"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
                  isOnline
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                    : 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                }`}
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {isOnline && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      isOnline ? 'bg-emerald-400' : 'bg-rose-400'
                    }`}
                  />
                </span>
                <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
              </span>
              <button
                onClick={signInWithGoogle}
                className="px-4 py-2 bg-[var(--accent-cyan)]/20 hover:bg-[var(--accent-cyan)]/30 text-[var(--accent-cyan)] text-sm font-medium rounded-lg transition-colors border border-[var(--accent-cyan)]/30"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
