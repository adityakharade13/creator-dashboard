import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "../components/Header";
import { StatusBadge } from "../components/StatusBadge";
import { ClientsAPI, ContentAPI, RevisionsAPI, AnalyticsAPI, SeedAPI } from "../lib/api";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, TrendingUp, Eye, Users, Activity, ChevronRight } from "lucide-react";

const StatCard = ({ label, value, sub, icon: Icon, trend, testid }) => (
  <div
    data-testid={testid}
    className="bg-[#121212] border border-zinc-800 rounded-xl p-5 hover:-translate-y-0.5 hover:border-zinc-700 transition-all duration-200"
  >
    <div className="flex items-start justify-between">
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">{label}</span>
        <span className="font-display text-3xl font-bold tracking-tight">{value}</span>
        {sub && <span className="text-[12px] text-zinc-500 mt-0.5">{sub}</span>}
      </div>
      <div className="h-9 w-9 rounded-md border border-zinc-800 bg-[#0A0A0A] flex items-center justify-center text-orange-500">
        <Icon className="w-4 h-4" strokeWidth={2} />
      </div>
    </div>
    {trend !== undefined && (
      <div className="mt-3 flex items-center gap-1 text-[12px] text-emerald-400">
        <TrendingUp className="w-3 h-3" />
        <span>+{trend}%</span>
        <span className="text-zinc-500 ml-1">vs last 30d</span>
      </div>
    )}
  </div>
);

export default function Dashboard() {
  const [clients, setClients] = useState([]);
  const [content, setContent] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    (async () => {
      try { await SeedAPI.seed(); } catch (e) { /* noop */ }
      const [c, ct, r, a] = await Promise.all([
        ClientsAPI.list(), ContentAPI.list(), RevisionsAPI.list(), AnalyticsAPI.overview(),
      ]);
      setClients(c); setContent(ct); setRevisions(r); setAnalytics(a);
    })();
  }, []);

  const activeClients = clients.filter((c) => c.status !== "completed").length;
  const pendingRevisions = revisions.filter((r) => r.status !== "approved").length;
  const upcomingContent = content.filter((c) => c.status !== "published").length;

  return (
    <div data-testid="dashboard-page">
      <Header title="Dashboard" subtitle="Welcome back — here's your studio at a glance" />

      <div className="px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up">
          <StatCard testid="stat-views" label="30d views" value={analytics ? (analytics.summary.total_views / 1000).toFixed(0) + "K" : "—"} sub="across all platforms" icon={Eye} trend={18.4} />
          <StatCard testid="stat-engagement" label="avg engagement" value={analytics ? analytics.summary.avg_engagement + "%" : "—"} sub="likes + comments / view" icon={Activity} trend={2.1} />
          <StatCard testid="stat-followers" label="followers" value={analytics ? (analytics.summary.current_followers / 1000).toFixed(1) + "K" : "—"} sub={analytics ? `+${analytics.summary.follower_growth.toLocaleString()} this month` : ""} icon={Users} trend={6.7} />
          <StatCard testid="stat-active-clients" label="active clients" value={activeClients} sub={`${pendingRevisions} pending revisions`} icon={ArrowUpRight} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2 bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Performance</div>
                <h3 className="font-display text-lg font-semibold mt-1">Views this month</h3>
              </div>
              <Link to="/analytics" className="text-[12px] text-zinc-400 hover:text-orange-500 flex items-center gap-1">View report <ChevronRight className="w-3 h-3" /></Link>
            </div>
            <div className="h-[260px]">
              {analytics && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.daily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F97316" stopOpacity={0.55} />
                        <stop offset="100%" stopColor="#F97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#52525B" fontSize={10} tickFormatter={(d) => new Date(d).getDate()} />
                    <YAxis stroke="#52525B" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: "#0A0A0A", border: "1px solid #27272A", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "#A1A1AA" }} />
                    <Area type="monotone" dataKey="views" stroke="#F97316" strokeWidth={2} fill="url(#g1)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Pipeline</div>
                <h3 className="font-display text-lg font-semibold mt-1">Up next</h3>
              </div>
              <Link to="/planner" className="text-[12px] text-zinc-400 hover:text-orange-500">{upcomingContent} items</Link>
            </div>
            <div className="flex flex-col gap-3">
              {content.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-zinc-800 bg-[#0A0A0A] hover:border-zinc-700 transition-all">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] text-white truncate">{c.title}</span>
                    <span className="text-[11px] text-zinc-500 capitalize">{c.platform} · {c.scheduled_date || "Unscheduled"}</span>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Clients</div>
                <h3 className="font-display text-lg font-semibold mt-1">Active projects</h3>
              </div>
              <Link to="/clients" className="text-[12px] text-zinc-400 hover:text-orange-500 flex items-center gap-1">All clients <ChevronRight className="w-3 h-3" /></Link>
            </div>
            <div className="flex flex-col">
              {clients.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-md flex items-center justify-center text-[12px] font-semibold text-white" style={{ backgroundColor: c.avatar_color || "#27272A" }}>{c.name?.[0]}</div>
                    <div className="flex flex-col leading-tight min-w-0">
                      <span className="text-[13px] text-white truncate">{c.name}</span>
                      <span className="text-[11px] text-zinc-500 truncate">{c.project}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.priority} />
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Revisions</div>
                <h3 className="font-display text-lg font-semibold mt-1">Needs your attention</h3>
              </div>
              <Link to="/revisions" className="text-[12px] text-zinc-400 hover:text-orange-500 flex items-center gap-1">Open board <ChevronRight className="w-3 h-3" /></Link>
            </div>
            <div className="flex flex-col">
              {revisions.slice(0, 5).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
                  <div className="flex flex-col leading-tight min-w-0">
                    <span className="text-[13px] text-white truncate">{r.title}</span>
                    <span className="text-[11px] text-zinc-500 truncate">{r.client_name} · v{(r.versions || []).length}</span>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
