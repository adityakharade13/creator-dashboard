import { useEffect, useState } from "react";
import { Header } from "../components/Header";
import { StatusBadge } from "../components/StatusBadge";
import { RevisionsAPI } from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, GitBranch, Trash2, ArrowRight, Clock } from "lucide-react";
import { toast } from "sonner";

const COLUMNS = [
  { key: "pending", label: "Pending", accent: "border-amber-500/40" },
  { key: "in_review", label: "In review", accent: "border-blue-500/40" },
  { key: "approved", label: "Approved", accent: "border-emerald-500/40" },
];
const empty = { title: "", client_name: "", project: "", request: "", status: "pending", priority: "medium", file_url: "" };

const priorityBorder = { urgent: "border-l-rose-500", high: "border-l-orange-500", medium: "border-l-zinc-600", low: "border-l-zinc-700" };

export default function Revisions() {
  const [revisions, setRevisions] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [detail, setDetail] = useState(null);
  const [versionNote, setVersionNote] = useState("");
  const [versionUrl, setVersionUrl] = useState("");

  const refresh = async () => setRevisions(await RevisionsAPI.list());
  useEffect(() => { refresh(); }, []);

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (r) => { setEditing(r); setForm({ ...r }); setOpen(true); };
  const save = async () => {
    if (!form.title || !form.request) { toast.error("Title and request required"); return; }
    try {
      if (editing) { await RevisionsAPI.update(editing.id, form); toast.success("Updated"); }
      else { await RevisionsAPI.create(form); toast.success("Revision created"); }
      setOpen(false); refresh();
    } catch { toast.error("Failed"); }
  };
  const remove = async (id) => { await RevisionsAPI.remove(id); toast.success("Removed"); refresh(); if (detail?.id === id) setDetail(null); };
  const moveStatus = async (r, status) => { await RevisionsAPI.update(r.id, { status }); refresh(); if (detail?.id === r.id) setDetail({ ...detail, status }); };

  const addVersion = async () => {
    if (!versionNote && !versionUrl) { toast.error("Add a note or file URL"); return; }
    const updated = await RevisionsAPI.update(detail.id, { add_version_note: versionNote || "Updated cut", add_version_url: versionUrl });
    setDetail(updated);
    setVersionNote(""); setVersionUrl("");
    toast.success("Version added");
    refresh();
  };

  const counts = { pending: 0, in_review: 0, approved: 0 };
  revisions.forEach((r) => { if (counts[r.status] !== undefined) counts[r.status]++; });

  return (
    <div data-testid="revisions-page">
      <Header
        title="Revision Tracker"
        subtitle={`${counts.pending} pending · ${counts.in_review} in review · ${counts.approved} approved`}
        action={<Button data-testid="add-revision-button" onClick={openNew} className="bg-orange-500 hover:bg-orange-600 h-9 rounded-md"><Plus className="w-4 h-4 mr-1.5" /> New revision</Button>}
      />
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {COLUMNS.map((col) => (
            <div key={col.key} className={`bg-[#121212] border border-zinc-800 rounded-xl border-t-2 ${col.accent} flex flex-col`}>
              <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="font-display text-[15px] font-semibold">{col.label}</span>
                  <span className="font-mono text-[11px] text-zinc-500">{counts[col.key]}</span>
                </div>
              </div>
              <div data-testid={`column-${col.key}`} className="p-3 flex flex-col gap-2.5 min-h-[200px]">
                {revisions.filter((r) => r.status === col.key).map((r) => (
                  <div
                    key={r.id}
                    data-testid={`revision-card-${r.id}`}
                    onClick={() => setDetail(r)}
                    className={`bg-[#0A0A0A] border border-zinc-800 border-l-2 ${priorityBorder[r.priority] || ""} rounded-lg p-4 cursor-pointer hover:border-zinc-700 transition-all group`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-[14px] text-white leading-snug">{r.title}</h4>
                      <StatusBadge status={r.priority} />
                    </div>
                    <p className="text-[12px] text-zinc-500 mt-2 line-clamp-2 leading-relaxed">{r.request}</p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-800/60">
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-500"><GitBranch className="w-3 h-3" />v{(r.versions || []).length}</div>
                      <div className="text-[11px] text-zinc-500 truncate max-w-[140px]">{r.client_name}</div>
                    </div>
                  </div>
                ))}
                {revisions.filter((r) => r.status === col.key).length === 0 && (
                  <div className="text-center text-[12px] text-zinc-600 py-8">No revisions here</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent data-testid="revision-detail-dialog" className="bg-[#0A0A0A] border-zinc-800 max-w-2xl">
          {detail && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={detail.status} />
                  <StatusBadge status={detail.priority} />
                </div>
                <DialogTitle className="font-display text-xl">{detail.title}</DialogTitle>
                <p className="text-[12px] text-zinc-500">{detail.client_name} {detail.project && `· ${detail.project}`}</p>
              </DialogHeader>

              <div className="mt-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">Request</div>
                <p className="text-[14px] text-zinc-300 leading-relaxed">{detail.request}</p>
              </div>

              <div className="mt-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">Move to</div>
                <div className="flex gap-2">
                  {COLUMNS.map((c) => (
                    <button key={c.key} data-testid={`move-${c.key}`} onClick={() => moveStatus(detail, c.key)} className={`px-3 h-8 rounded-md border text-[12px] capitalize ${detail.status === c.key ? "border-orange-500/50 bg-orange-500/10 text-orange-400" : "border-zinc-800 text-zinc-400 hover:border-zinc-700"}`}>{c.label}</button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">Version history</div>
                <div className="flex flex-col gap-2">
                  {(detail.versions || []).slice().reverse().map((v) => (
                    <div key={v.version} className="flex items-start gap-3 p-3 rounded-lg border border-zinc-800 bg-[#121212]">
                      <div className="h-7 w-7 rounded-md bg-orange-500/10 border border-orange-500/30 flex items-center justify-center font-mono text-[11px] text-orange-400">v{v.version}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] text-white">{v.note || "Update"}</div>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(v.created_at).toLocaleString()}</span>
                          {v.file_url && <><span className="divider-dot" /><a href={v.file_url} target="_blank" rel="noreferrer" className="text-orange-500 hover:underline truncate">View file</a></>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-end gap-2">
                  <div className="flex-1">
                    <Input placeholder="Note (e.g., 'Reduced runtime by 4s')" value={versionNote} onChange={(e) => setVersionNote(e.target.value)} className="bg-[#121212] border-zinc-800" />
                  </div>
                  <div className="flex-1">
                    <Input placeholder="File URL (optional)" value={versionUrl} onChange={(e) => setVersionUrl(e.target.value)} className="bg-[#121212] border-zinc-800" />
                  </div>
                  <Button data-testid="add-version-btn" onClick={addVersion} className="bg-orange-500 hover:bg-orange-600">Add version <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
                </div>
              </div>

              <DialogFooter className="mt-4 flex !justify-between">
                <Button variant="ghost" onClick={() => { remove(detail.id); }} className="text-rose-400 hover:bg-rose-500/10"><Trash2 className="w-3.5 h-3.5 mr-1" /> Delete</Button>
                <Button onClick={() => openEdit(detail)} variant="outline" className="border-zinc-800 hover:bg-zinc-900">Edit details</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#0A0A0A] border-zinc-800 max-w-xl">
          <DialogHeader><DialogTitle className="font-display text-xl">{editing ? "Edit revision" : "New revision request"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Title</Label>
              <Input data-testid="rev-title-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Client</Label>
              <Input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Project</Label>
              <Input value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_review">In review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Request</Label>
              <Textarea data-testid="rev-request-input" value={form.request} onChange={(e) => setForm({ ...form, request: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" rows={4} />
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">File URL</Label>
              <Input value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="https://frame.io/..." className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-zinc-400">Cancel</Button>
            <Button data-testid="save-revision-btn" onClick={save} className="bg-orange-500 hover:bg-orange-600">{editing ? "Save" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
