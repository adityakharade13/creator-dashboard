const styles = {
  // client/project status
  in_progress: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  review: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  on_hold: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
  // payment
  paid: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  partial: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  unpaid: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  // priority
  urgent: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  medium: "bg-zinc-500/10 text-zinc-300 border-zinc-700",
  low: "bg-zinc-500/10 text-zinc-500 border-zinc-800",
  // content status
  idea: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  scripting: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  filming: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  editing: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  scheduled: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  published: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  // revisions
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  in_review: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

const labelMap = {
  in_progress: "In progress",
  review: "In review",
  on_hold: "On hold",
  in_review: "In review",
};

export const StatusBadge = ({ status, className = "" }) => {
  const key = (status || "").toLowerCase();
  const cls = styles[key] || "bg-zinc-500/10 text-zinc-400 border-zinc-700";
  const label = labelMap[key] || (status || "").replace(/_/g, " ");
  return (
    <span
      data-testid={`badge-${key}`}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium capitalize ${cls} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
};
