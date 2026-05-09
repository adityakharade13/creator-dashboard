import { useEffect, useMemo, useState } from "react";
import { Header } from "../components/Header";
import { StatusBadge } from "../components/StatusBadge";
import { ContentAPI } from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, ChevronLeft, ChevronRight, Trash2, Upload, FileText } from "lucide-react";
import { toast } from "sonner";

const PLATFORMS = ["instagram", "tiktok", "youtube", "twitter"];
const STATUSES = ["idea", "scripting", "filming", "editing", "scheduled", "published"];
const TYPES = ["reel", "short", "longform", "post"];
const empty = { title: "", type: "reel", platform: "instagram", scheduled_date: "", status: "idea", script: "", hook: "", notes: "" };

const monthLabel = (d) => d.toLocaleString("en-US", { month: "long", year: "numeric" });
const fmt = (d) => d.toISOString().split("T")[0];

export default function Planner() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [view, setView] = useState("calendar"); // calendar | list

  const refresh = async () => setItems(await ContentAPI.list());
  useEffect(() => { refresh(); }, []);

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startDay = first.getDay();
    const last = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDay; i++) cells.push(null);
    for (let d = 1; d <= last; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  const itemsByDate = useMemo(() => {
    const map = {};
    items.forEach((it) => { if (it.scheduled_date) (map[it.scheduled_date] ||= []).push(it); });
    return map;
  }, [items]);

  const openNew = (date) => { setEditing(null); setForm({ ...empty, scheduled_date: date || "" }); setOpen(true); };
  const openEdit = (it) => { setEditing(it); setForm({ ...it }); setOpen(true); };

  const save = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    try {
      if (editing) { await ContentAPI.update(editing.id, form); toast.success("Updated"); }
      else { await ContentAPI.create(form); toast.success("Idea added"); }
      setOpen(false); refresh();
    } catch { toast.error("Failed"); }
  };

  const remove = async (id) => { await ContentAPI.remove(id); toast.success("Removed"); refresh(); };
  const toggleUploaded = async (it) => { await ContentAPI.update(it.id, { uploaded: !it.uploaded, status: !it.uploaded ? "published" : it.status }); refresh(); };

  const ideas = items.filter((i) => i.status === "idea");
  const scripts = items.filter((i) => (i.script && i.script.length > 0) || i.status === "scripting");
  const today = new Date(); const todayStr = fmt(today);
  const totalThisMonth = items.filter((i) => i.scheduled_date?.startsWith(fmt(cursor).slice(0, 7))).length;

  return (
    <div data-testid="planner-page">
      <Header
        title="Content Planner"
        subtitle="Plan reels, scripts and uploads"
        action={
          <Button data-testid="add-content-button" onClick={() => openNew("")} className="bg-orange-500 hover:bg-orange-600 h-9 rounded-md">
            <Plus className="w-4 h-4 mr-1.5" /> New idea
          </Button>
        }
      />
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5"><div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Scheduled this month</div><div className="font-display text-3xl font-bold mt-2">{totalThisMonth}</div></div>
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5"><div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Reel ideas</div><div className="font-display text-3xl font-bold mt-2 text-violet-400">{ideas.length}</div></div>
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5"><div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Scripts in progress</div><div className="font-display text-3xl font-bold mt-2 text-blue-400">{scripts.length}</div></div>
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5"><div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Uploaded</div><div className="font-display text-3xl font-bold mt-2 text-emerald-400">{items.filter((i) => i.uploaded).length}</div></div>
        </div>

        <div className="bg-[#121212] border border-zinc-800 rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="h-8 w-8 rounded-md border border-zinc-800 flex items-center justify-center hover:border-zinc-700"><ChevronLeft className="w-4 h-4" /></button>
              <h3 data-testid="calendar-month" className="font-display text-lg font-semibold w-44 text-center">{monthLabel(cursor)}</h3>
              <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="h-8 w-8 rounded-md border border-zinc-800 flex items-center justify-center hover:border-zinc-700"><ChevronRight className="w-4 h-4" /></button>
            </div>
            <div className="flex items-center border border-zinc-800 rounded-md p-0.5">
              <button data-testid="view-calendar-btn" onClick={() => setView("calendar")} className={`px-3 h-7 text-[12px] rounded ${view === "calendar" ? "bg-zinc-800 text-white" : "text-zinc-500"}`}>Calendar</button>
              <button data-testid="view-list-btn" onClick={() => setView("list")} className={`px-3 h-7 text-[12px] rounded ${view === "list" ? "bg-zinc-800 text-white" : "text-zinc-500"}`}>List</button>
            </div>
          </div>

          {view === "calendar" ? (
            <div>
              <div className="grid grid-cols-7 px-3 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="px-2 py-1.5">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-2 p-3">
                {days.map((day, idx) => {
                  if (!day) return <div key={idx} className="h-28 rounded-md bg-transparent" />;
                  const ds = fmt(day);
                  const list = itemsByDate[ds] || [];
                  const isToday = ds === todayStr;
                  return (
                    <button key={idx} onClick={() => openNew(ds)} data-testid={`calendar-cell-${ds}`} className={`group h-28 rounded-md border bg-[#0A0A0A] p-2 text-left transition-all hover:border-orange-500/40 hover:bg-[#0e0e0f] flex flex-col gap-1 ${isToday ? "border-orange-500/50" : "border-zinc-800"}`}>
                      <div className={`text-[11px] font-mono ${isToday ? "text-orange-500" : "text-zinc-500"}`}>{day.getDate()}</div>
                      <div className="flex flex-col gap-1 overflow-hidden">
                        {list.slice(0, 2).map((it) => (
                          <span key={it.id} className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 truncate">{it.title}</span>
                        ))}
                        {list.length > 2 && <span className="text-[10px] text-zinc-500">+{list.length - 2} more</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              {items.length === 0 && <div className="p-10 text-center text-sm text-zinc-500">No content yet.</div>}
              {items.map((it) => (
                <div key={it.id} data-testid={`content-row-${it.id}`} className="px-5 py-4 border-b border-zinc-800 last:border-0 flex items-center gap-4 hover:bg-zinc-900/40">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] text-white truncate">{it.title}</span>
                      {it.uploaded && <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">uploaded</span>}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5 capitalize">
                      <span>{it.platform}</span><span className="divider-dot"/><span>{it.type}</span><span className="divider-dot"/><span>{it.scheduled_date || "Unscheduled"}</span>
                    </div>
                  </div>
                  <StatusBadge status={it.status} />
                  <button onClick={() => toggleUploaded(it)} className="h-8 w-8 rounded-md border border-zinc-800 flex items-center justify-center hover:border-zinc-700 text-zinc-400 hover:text-orange-500" title="Toggle uploaded"><Upload className="w-3.5 h-3.5" /></button>
                  <button onClick={() => openEdit(it)} className="h-8 px-3 text-[12px] rounded-md border border-zinc-800 hover:border-zinc-700">Edit</button>
                  <button onClick={() => remove(it.id)} className="h-8 w-8 rounded-md hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Idea bank</div>
                <h3 className="font-display text-lg font-semibold mt-1">Reel ideas</h3>
              </div>
              <Button onClick={() => openNew("")} variant="ghost" size="sm" className="text-zinc-400 hover:text-orange-500"><Plus className="w-3.5 h-3.5 mr-1" />Add idea</Button>
            </div>
            <div className="flex flex-col gap-2">
              {ideas.length === 0 && <div className="text-sm text-zinc-500 py-6 text-center">No ideas yet — capture them as they hit.</div>}
              {ideas.map((i) => (
                <div key={i.id} className="flex items-center justify-between p-3 rounded-lg border border-zinc-800 bg-[#0A0A0A] hover:border-zinc-700">
                  <div className="flex flex-col leading-tight min-w-0">
                    <span className="text-[13px] truncate">{i.title}</span>
                    {i.hook && <span className="text-[11px] text-zinc-500 truncate">Hook: {i.hook}</span>}
                  </div>
                  <button onClick={() => openEdit(i)} className="text-[12px] text-zinc-400 hover:text-orange-500">Develop →</button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Writing</div>
                <h3 className="font-display text-lg font-semibold mt-1">Active scripts</h3>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {scripts.length === 0 && <div className="text-sm text-zinc-500 py-6 text-center">No scripts in progress.</div>}
              {scripts.slice(0, 4).map((s) => (
                <button key={s.id} onClick={() => openEdit(s)} className="text-left p-3 rounded-lg border border-zinc-800 bg-[#0A0A0A] hover:border-zinc-700">
                  <div className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-zinc-500" /><span className="text-[13px]">{s.title}</span></div>
                  {s.script && <p className="text-[12px] text-zinc-500 mt-1.5 line-clamp-2 leading-relaxed">{s.script}</p>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="content-dialog" className="bg-[#0A0A0A] border-zinc-800 max-w-xl">
          <DialogHeader><DialogTitle className="font-display text-xl">{editing ? "Edit content" : "New content idea"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Title</Label>
              <Input data-testid="content-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">{TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Platform</Label>
              <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">{PLATFORMS.map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Scheduled date</Label>
              <Input type="date" value={form.scheduled_date || ""} onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">{STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace("_", " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Hook</Label>
              <Input value={form.hook} onChange={(e) => setForm({ ...form, hook: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" placeholder="The first line viewers see" />
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Script</Label>
              <Textarea value={form.script} onChange={(e) => setForm({ ...form, script: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800 font-mono text-[13px]" rows={5} placeholder="Hook → setup → payoff → CTA" />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-zinc-400">Cancel</Button>
            <Button data-testid="save-content-btn" onClick={save} className="bg-orange-500 hover:bg-orange-600">{editing ? "Save" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
