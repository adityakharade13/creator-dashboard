import { NavLink } from "react-router-dom";
import { LayoutGrid, Users, CalendarDays, GitPullRequest, FolderKanban, BarChart3, Sparkles } from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true, testid: "nav-dashboard" },
  { to: "/clients", label: "Clients", icon: Users, testid: "nav-clients" },
  { to: "/planner", label: "Content Planner", icon: CalendarDays, testid: "nav-planner" },
  { to: "/revisions", label: "Revisions", icon: GitPullRequest, testid: "nav-revisions" },
  { to: "/assets", label: "Assets", icon: FolderKanban, testid: "nav-assets" },
  { to: "/analytics", label: "Analytics", icon: BarChart3, testid: "nav-analytics" },
];

export const Sidebar = () => {
  return (
    <aside
      data-testid="sidebar-nav"
      className="fixed left-0 top-0 h-screen w-64 border-r border-zinc-800 bg-[#0A0A0A] flex flex-col z-40"
    >
      <div className="px-5 pt-6 pb-4 flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-md bg-orange-500 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-display font-bold text-[15px] tracking-tight">Cutroom</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 mt-1">Creator OS</span>
        </div>
      </div>

      <div className="px-3 mt-2">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 px-3 pb-2">Workspace</div>
        <nav className="flex flex-col gap-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              data-testid={item.testid}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`
              }
            >
              <item.icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-zinc-800">
        <div className="rounded-lg border border-zinc-800 bg-[#121212] p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-orange-500 mb-2">Pro tip</div>
          <p className="text-[13px] text-zinc-300 leading-relaxed">Drag content cards onto calendar slots to schedule them in one motion.</p>
        </div>
        <div className="flex items-center gap-3 mt-4 px-1">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-orange-500 to-purple-500 flex items-center justify-center text-xs font-semibold">A</div>
          <div className="flex flex-col leading-tight">
            <span className="text-[13px] text-white">Alex Rhodes</span>
            <span className="text-[11px] text-zinc-500">Solo workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
