const labels: Record<string, string> = {
  waiting: "Waiting",
  matched: "Matched",
  playing: "Playing",
  reporting: "Reporting",
  disputed: "Disputed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status status-${status}`}>{labels[status] ?? status}</span>;
}
