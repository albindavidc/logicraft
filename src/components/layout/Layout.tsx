import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import { useState } from 'react';

export default function Layout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] overflow-hidden dot-grid">
      <Sidebar isCollapsed={isSidebarCollapsed} toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Ambient background glow dots */}
        <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-[var(--accent-violet)]/10 to-transparent pointer-events-none -z-10 blur-3xl"></div>
        
        <TopNavbar />
        
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 relative z-0 hide-scrollbar pb-24 md:pb-6">
          <Outlet />
        </main>
        
        {/* Bottom Progress Rail */}
        <div className="h-12 bg-[#1A1F2E]/80 backdrop-blur-md border-t border-white/5 flex items-center px-4 md:px-8 gap-4 md:gap-6 text-[11px] font-medium shrink-0 mt-auto">
          <span className="text-[var(--accent-cyan)] uppercase tracking-wider font-bold">Suggested Next</span>
          <span className="text-[var(--text-secondary)] flex items-center gap-2 max-w-[200px] sm:max-w-none truncate">
            <span className="px-2 py-0.5 bg-slate-700 rounded text-white">Hard</span>
            <span className="truncate">Cylinder surface area calculation with variables</span>
          </span>
          <div className="flex-1"></div>
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <span className="text-[var(--text-muted)] hidden sm:block">Status: <b className="text-[var(--text-secondary)]">Online</b></span>
            <div className="w-2 h-2 rounded-full bg-[var(--accent-green)]"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
