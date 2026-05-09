import { Search, Plus, Bell, Command } from "lucide-react";
import { Button } from "./ui/button";

export const Header = ({ title, subtitle, action }) => {
  return (
    <header
      data-testid="page-header"
      className="sticky top-0 z-30 h-16 border-b border-zinc-800 bg-[#0A0A0A]/85 backdrop-blur-xl"
    >
      <div className="h-full px-8 flex items-center justify-between gap-6">
        <div className="flex flex-col leading-tight">
          <h1 className="font-display text-[20px] font-bold tracking-tight" data-testid="page-title">{title}</h1>
          {subtitle && <span className="text-[12px] text-zinc-500 mt-0.5">{subtitle}</span>}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 h-9 px-3 rounded-md border border-zinc-800 bg-[#121212] text-zinc-500 text-sm w-[280px]">
            <Search className="w-4 h-4" />
            <span className="text-[13px]">Search anything</span>
            <span className="ml-auto flex items-center gap-1">
              <span className="kbd flex items-center gap-1"><Command className="w-3 h-3" /> K</span>
            </span>
          </div>
          <button data-testid="notifications-btn" className="h-9 w-9 rounded-md border border-zinc-800 bg-[#121212] flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
            <Bell className="w-4 h-4" />
          </button>
          {action ? (
            action
          ) : (
            <Button data-testid="header-action-btn" className="bg-orange-500 hover:bg-orange-600 text-white h-9 px-4 rounded-md font-medium">
              <Plus className="w-4 h-4 mr-1.5" /> New
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
