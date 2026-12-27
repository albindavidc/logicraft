import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BrainCircuit, Map, Sigma, LayoutDashboard, Trophy, User, Code2, PanelLeftOpen, PanelLeftClose, LogIn } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useUserStore } from '../../store/useUserStore';
import { getActiveUsername } from '../../utils/streak';
import { signInWithGoogle } from '../../lib/firebase';

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const topNavItems = [
  { icon: Map, label: 'Roadmap', path: '/topics' },
  { icon: BrainCircuit, label: 'Brain Gym', path: '/problems' },
  { icon: Sigma, label: 'Equations', path: '/formulas' },
];

const midNavItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Trophy, label: 'Leaderboard', path: '/leaderboard' },
];

export default function Sidebar({ isCollapsed, toggleCollapse }: SidebarProps) {
  const authUser = useUserStore((s) => s.authUser);
  const storedUsername = useUserStore((s) => s.username);
  const activeUsername = getActiveUsername(authUser, storedUsername);

  const renderNavLink = (item: { icon: typeof Home; label: string; path: string }) => (
    <NavLink
      key={item.path}
      to={item.path}
      title={isCollapsed ? item.label : undefined}
      className={({ isActive }) => cn(
        "flex items-center gap-3 p-3 transition-all duration-200 group relative",
        isActive 
          ? "sidebar-active text-white font-medium rounded-r-lg"
          : "text-[var(--text-secondary)] hover:text-white rounded-lg hover:bg-white/5"
      )}
    >
      {({ isActive }) => (
        <>
          <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-[var(--accent-cyan)]" : "")} />
          {!isCollapsed && (
            <span className="whitespace-nowrap text-sm">{item.label}</span>
          )}
        </>
      )}
    </NavLink>
  );

  return (
    <motion.aside
      initial={{ width: isCollapsed ? 72 : 280 }}
      animate={{ width: isCollapsed ? 72 : 280 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
      className="hidden md:flex flex-col h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] relative z-20"
    >
      {/* Brand / Top Expand-Collapse Header */}
      <div className={cn("flex items-center h-16 mt-2 mb-4 relative", isCollapsed ? "justify-center px-3" : "justify-between px-4")}>
        {isCollapsed ? (
          <div className="relative group flex items-center justify-center">
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label="Open sidebar"
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[var(--accent-cyan)] hover:bg-white/10 hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]/60"
            >
              {/* Default logo (fades out on hover/focus) */}
              <Code2 className="w-7 h-7 stroke-[2.4] transition-all duration-200 opacity-100 scale-100 group-hover:opacity-0 group-hover:scale-75 group-focus-visible:opacity-0 group-focus-visible:scale-75" />
              {/* Expand icon (fades in on hover/focus) */}
              <PanelLeftOpen className="w-5 h-5 stroke-[1.9] absolute transition-all duration-200 opacity-0 scale-75 text-slate-100 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100" />
            </button>

            {/* Floating "Open sidebar" tooltip */}
            <span
              role="tooltip"
              className="pointer-events-none select-none absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-900 text-xs font-medium shadow-xl whitespace-nowrap z-50 opacity-0 -translate-x-1 transition-all duration-150 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0"
            >
              Open sidebar
            </span>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-center justify-center flex-shrink-0 text-[var(--accent-cyan)]">
                <Code2 className="w-8 h-8 stroke-[2.5]" />
              </div>
              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-display font-bold text-xl tracking-tight text-white m-0 whitespace-nowrap truncate"
              >
                Logi<span className="neon-cyan-text">Craft</span>
              </motion.h1>
            </div>

            <button
              type="button"
              onClick={toggleCollapse}
              title="Close sidebar"
              aria-label="Close sidebar"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors duration-150 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)]/60"
            >
              <PanelLeftClose className="w-5 h-5 stroke-[1.9]" />
            </button>
          </>
        )}
      </div>

      {/* Top & Mid Nav Groups */}
      <div className="flex-1 flex flex-col px-3 overflow-y-auto">
        {/* Top: Roadmap, Brain Gym, Equations */}
        <nav aria-label="Primary navigation" className="space-y-1">
          {topNavItems.map(renderNavLink)}
        </nav>

        {/* Mid: Home, Leaderboard */}
        <nav
          aria-label="Community navigation"
          className="my-auto py-4 space-y-1 border-y border-[var(--border-subtle)]"
        >
          {midNavItems.map(renderNavLink)}
        </nav>
      </div>

      {/* Bottom: Profile & Dashboard (+ Collapse) */}
      <div className="p-3 mt-auto space-y-1 border-t border-[var(--border-subtle)]">
        {authUser && activeUsername ? (
          <NavLink
            to={`/${activeUsername}`}
            title={isCollapsed ? 'Profile' : undefined}
            className={({ isActive }) => cn(
              "flex items-center gap-3 p-3 transition-all duration-200 group relative",
              isActive 
                ? "sidebar-active text-white font-medium rounded-r-lg"
                : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-white rounded-lg"
            )}
          >
            {({ isActive }) => (
              <>
                <User className={cn("w-5 h-5 flex-shrink-0", isActive ? "text-[var(--accent-cyan)]" : "")} />
                {!isCollapsed && (
                  <span className="whitespace-nowrap text-sm">Profile</span>
                )}
              </>
            )}
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            title={isCollapsed ? 'Sign In' : undefined}
            className="flex items-center gap-3 p-3 rounded-lg w-full text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/10 transition-colors"
          >
            <LogIn className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="whitespace-nowrap text-sm font-medium">Sign In</span>
            )}
          </button>
        )}

        {renderNavLink({ icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' })}
      </div>
    </motion.aside>
  );
}
