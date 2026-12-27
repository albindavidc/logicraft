import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BrainCircuit, Map, Sigma, LayoutDashboard, Trophy, User, Code2, ChevronLeft, ChevronRight, LogIn } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useUserStore } from '../../store/useUserStore';
import { getActiveUsername } from '../../utils/streak';
import { signInWithGoogle } from '../../lib/firebase';

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const navItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: BrainCircuit, label: 'Brain Gym', path: '/problems' },
  { icon: Map, label: 'Topics & Roadmap', path: '/topics' },
  { icon: Sigma, label: 'Cheat Sheet', path: '/formulas' },
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Trophy, label: 'Leaderboard', path: '/leaderboard' },
];

export default function Sidebar({ isCollapsed, toggleCollapse }: SidebarProps) {
  const authUser = useUserStore((s) => s.authUser);
  const storedUsername = useUserStore((s) => s.username);
  const activeUsername = getActiveUsername(authUser, storedUsername);

  return (
    <motion.aside
      initial={{ width: isCollapsed ? 72 : 280 }}
      animate={{ width: isCollapsed ? 72 : 280 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
      className="hidden md:flex flex-col h-full bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] relative z-20"
    >
      {/* Brand */}
      <div className="flex items-center h-16 px-4 mb-4 mt-2">
        <div className="flex items-center gap-2 w-full">
          <div className="flex items-center justify-center flex-shrink-0 text-[var(--accent-cyan)]">
            <Code2 className="w-8 h-8 stroke-[2.5]" />
          </div>
          {!isCollapsed && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-display font-bold text-xl tracking-tight text-white m-0"
            >
              Logi<span className="neon-cyan-text">Craft</span>
            </motion.h1>
          )}
        </div>
      </div>

      {/* Nav Links */}
      <div className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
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
        ))}
      </div>

      {/* Bottom Profile / Collapse */}
      <div className="p-3 mt-auto space-y-2 border-t border-[var(--border-subtle)]">
        {authUser && activeUsername ? (
          <NavLink
            to={`/${activeUsername}`}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
              isActive 
                ? "bg-[var(--accent-violet)]/10 text-[var(--accent-violet)] font-medium"
                : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-white"
            )}
          >
            <User className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="whitespace-nowrap">Profile</span>
            )}
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="flex items-center gap-3 px-3 py-3 rounded-xl w-full text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)]/10 transition-colors"
          >
            <LogIn className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="whitespace-nowrap text-sm font-medium">Sign In</span>
            )}
          </button>
        )}
        
        <button
          onClick={toggleCollapse}
          className="flex items-center gap-3 px-3 py-3 rounded-xl w-full text-[var(--text-muted)] hover:bg-white/5 hover:text-white transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5 flex-shrink-0" /> : <ChevronLeft className="w-5 h-5 flex-shrink-0" />}
          {!isCollapsed && <span className="whitespace-nowrap">Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
