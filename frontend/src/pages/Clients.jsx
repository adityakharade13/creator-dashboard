import { useEffect, useState } from "react";
import { Header } from "../components/Header";
import { StatusBadge } from "../components/StatusBadge";
import { ClientsAPI } from "../lib/api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Plus, Trash2, Pencil, DollarSign } from "lucide-react";
import { toast } from "sonner";

const COLORS = ["#F97316", "#3B82F6", "#8B5CF6", "#10B981", "#EAB308", "#EF4444", "#06B6D4", "#EC4899"];
const empty = { name: "", company: "", project: "", status: "in_progress", priority: "medium", deadline: "", payment_status: "unpaid", amount: 0, notes: "" };

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const refresh = async () => setClients(await ClientsAPI.list());
  useEffect(() => { refresh(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ ...empty, avatar_color: COLORS[Math.floor(Math.random() * COLORS.length)] });
    setOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ ...c });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name || !form.project) { toast.error("Name and project are required"); return; }
    try {
      if (editing) {
        await ClientsAPI.update(editing.id, { ...form, amount: parseFloat(form.amount) || 0 });
        toast.success("Client updated");
      } else {
        await ClientsAPI.create({ ...form, amount: parseFloat(form.amount) || 0, avatar_color: form.avatar_color || COLORS[0] });
        toast.success("Client added");
      }
      setOpen(false);
      refresh();
    } catch { toast.error("Something went wrong"); }
  };

  const remove = async (id) => {
    await ClientsAPI.remove(id);
    toast.success("Client removed");
    refresh();
  };

  const totalRevenue = clients.reduce((acc, c) => acc + (c.payment_status === "paid" ? Number(c.amount) || 0 : 0), 0);
  const pending = clients.reduce((acc, c) => acc + (c.payment_status !== "paid" ? Number(c.amount) || 0 : 0), 0);

  return (
    <div data-testid="clients-page">
      <Header
        title="Clients"
        subtitle={`${clients.length} clients tracked`}
        action={
          <Button data-testid="add-client-button" onClick={openNew} className="bg-orange-500 hover:bg-orange-600 h-9 rounded-md">
            <Plus className="w-4 h-4 mr-1.5" /> Add client
          </Button>
        }
      />
      <div className="px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Revenue collected</div>
            <div className="font-display text-3xl font-bold mt-2">${totalRevenue.toLocaleString()}</div>
          </div>
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Outstanding</div>
            <div className="font-display text-3xl font-bold mt-2 text-amber-400">${pending.toLocaleString()}</div>
          </div>
          <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">Active</div>
            <div className="font-display text-3xl font-bold mt-2">{clients.filter((c) => c.status !== "completed").length}</div>
          </div>
        </div>

        <div className="bg-[#121212] border border-zinc-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 px-5 py-3 border-b border-zinc-800 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            <div className="col-span-3">Client</div>
            <div className="col-span-3">Project</div>
            <div className="col-span-1">Priority</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Payment</div>
            <div className="col-span-1">Deadline</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
          {clients.length === 0 && (
            <div data-testid="empty-clients" className="p-10 text-center text-zinc-500 text-sm">No clients yet — add your first one.</div>
          )}
          {clients.map((c) => (
            <div key={c.id} data-testid={`client-row-${c.id}`} className="grid grid-cols-12 px-5 py-4 border-b border-zinc-800 last:border-0 hover:bg-zinc-900/40 transition-colors items-center">
              <div className="col-span-3 flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-md flex items-center justify-center text-[13px] font-semibold text-white shrink-0" style={{ backgroundColor: c.avatar_color || "#27272A" }}>{c.name?.[0]}</div>
                <div className="flex flex-col leading-tight min-w-0">
                  <span className="text-[13px] text-white truncate">{c.name}</span>
                  <span className="text-[11px] text-zinc-500 truncate">{c.company || "—"}</span>
                </div>
              </div>
              <div className="col-span-3 text-[13px] text-zinc-300 truncate">{c.project}</div>
              <div className="col-span-1"><StatusBadge status={c.priority} /></div>
              <div className="col-span-2"><StatusBadge status={c.status} /></div>
              <div className="col-span-1 flex items-center gap-1.5 text-[12px]">
                <DollarSign className="w-3 h-3 text-zinc-500" />
                <StatusBadge status={c.payment_status} />
              </div>
              <div className="col-span-1 text-[12px] text-zinc-400">{c.deadline || "—"}</div>
              <div className="col-span-1 flex justify-end gap-1">
                <button data-testid={`edit-client-${c.id}`} onClick={() => openEdit(c)} className="h-8 w-8 rounded-md hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                <button data-testid={`delete-client-${c.id}`} onClick={() => remove(c.id)} className="h-8 w-8 rounded-md hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="client-dialog" className="bg-[#0A0A0A] border-zinc-800 max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{editing ? "Edit client" : "Add new client"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="col-span-1">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Name</Label>
              <Input data-testid="client-name-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div className="col-span-1">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Company</Label>
              <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Project</Label>
              <Input data-testid="client-project-input" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="review">In review</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on_hold">On hold</SelectItem>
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
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Deadline</Label>
              <Input type="date" value={form.deadline || ""} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div>
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Payment</Label>
              <Select value={form.payment_status} onValueChange={(v) => setForm({ ...form, payment_status: v })}>
                <SelectTrigger className="mt-1.5 bg-[#121212] border-zinc-800"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-zinc-800">
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Amount (USD)</Label>
              <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" />
            </div>
            <div className="col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 font-mono">Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-1.5 bg-[#121212] border-zinc-800" rows={3} />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-zinc-400">Cancel</Button>
            <Button data-testid="save-client-btn" onClick={save} className="bg-orange-500 hover:bg-orange-600">{editing ? "Save changes" : "Create client"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
