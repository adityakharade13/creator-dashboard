import { useEffect, useState } from "react";
import { Header } from "../components/Header";
import { AnalyticsAPI } from "../lib/api";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, LineChart, Line, CartesianGrid, Legend } from "recharts";
import { Eye, Heart, Users, TrendingUp, ArrowUpRight } from "lucide-react";

const Stat = ({ icon: Icon, label, value, sub }) => (
  <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5">
    <div className="flex items-start justify-between">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">{label}</div>
        <div className="font-display text-3xl font-bold mt-2">{value}</div>
        {sub && <div className="text-[12px] text-emerald-400 mt-1.5 flex items-center gap-1"><TrendingUp className="w-3 h-3" />{sub}</div>}
      </div>
      <div className="h-9 w-9 rounded-md border border-zinc-800 bg-[#0A0A0A] flex items-center justify-center text-orange-500"><Icon className="w-4 h-4" /></div>
    </div>
  </div>
);

export default function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { AnalyticsAPI.overview().then(setData); }, []);

  if (!data) return (<div><Header title="Analytics" subtitle="Loading insights" /></div>);

  return (
    <div data-testid="analytics-page">
      <Header title="Analytics" subtitle="Last 30 days · all platforms" />
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Stat icon={Eye} label="Total views" value={(data.summary.total_views / 1000000).toFixed(2) + "M"} sub="+18.4% vs prev" />
          <Stat icon={Heart} label="Engagement" value={data.summary.avg_engagement + "%"} sub="+0.6pp" />
          <Stat icon={Users} label="Followers" value={data.summary.current_followers.toLocaleString()} sub={`+${data.summary.follower_growth.toLocaleString()}`} />
          <Stat icon={ArrowUpRight} label="Top engagement" value="9.1%" sub="Color grade reel" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="lg:col-span-2 bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Trend</div>
                <h3 className="font-display text-lg font-semibold mt-1">Daily views</h3>
              </div>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.daily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#F97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1f1f22" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#52525B" fontSize={10} tickFormatter={(d) => new Date(d).getDate()} />
                  <YAxis stroke="#52525B" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: "#0A0A0A", border: "1px solid #27272A", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="views" stroke="#F97316" strokeWidth={2} fill="url(#g2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Distribution</div>
            <h3 className="font-display text-lg font-semibold mt-1 mb-4">Platforms</h3>
            <div className="flex flex-col gap-3">
              {data.platforms.map((p) => (
                <div key={p.name}>
                  <div className="flex items-center justify-between text-[12px] mb-1.5">
                    <span className="text-zinc-300">{p.name}</span>
                    <span className="font-mono text-zinc-500">{(p.views / 1000).toFixed(0)}k · {p.share}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-400" style={{ width: `${p.share}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Audience</div>
            <h3 className="font-display text-lg font-semibold mt-1 mb-4">Follower growth</h3>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.daily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="#1f1f22" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#52525B" fontSize={10} tickFormatter={(d) => new Date(d).getDate()} />
                  <YAxis stroke="#52525B" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`} />
                  <Tooltip contentStyle={{ background: "#0A0A0A", border: "1px solid #27272A", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="followers" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Engagement</div>
            <h3 className="font-display text-lg font-semibold mt-1 mb-4">Daily engagement %</h3>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily.slice(-14)} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="#1f1f22" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" stroke="#52525B" fontSize={10} tickFormatter={(d) => new Date(d).getDate()} />
                  <YAxis stroke="#52525B" fontSize={10} />
                  <Tooltip contentStyle={{ background: "#0A0A0A", border: "1px solid #27272A", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="engagement" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-[#121212] border border-zinc-800 rounded-xl mt-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Top performing</div>
            <h3 className="font-display text-lg font-semibold mt-1">Most-watched content</h3>
          </div>
          {data.top_content.map((c, idx) => (
            <div key={idx} data-testid={`top-content-${idx}`} className="flex items-center gap-4 px-6 py-4 border-b border-zinc-800 last:border-0 hover:bg-zinc-900/40 transition-colors">
              <div className="font-mono text-[12px] text-zinc-500 w-6">{String(idx + 1).padStart(2, "0")}</div>
              <div className="h-14 w-24 rounded-md overflow-hidden border border-zinc-800 shrink-0">
                <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[14px] text-white truncate">{c.title}</div>
                <div className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">{c.platform}</div>
              </div>
              <div className="text-right hidden sm:block">
                <div className="font-display text-lg font-semibold">{(c.views / 1000).toFixed(0)}k</div>
                <div className="text-[11px] text-zinc-500">views</div>
              </div>
              <div className="text-right hidden md:block">
                <div className="font-display text-lg font-semibold text-emerald-400">{c.engagement}%</div>
                <div className="text-[11px] text-zinc-500">engagement</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
