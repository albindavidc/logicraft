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
        
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 relative z-0 hide-scrollbar pb-8 md:pb-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
