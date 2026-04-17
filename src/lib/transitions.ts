type Status = "submitted" | "in_progress" | "resolved" | "rejected" | "closed";

const allowed: Record<Status, Status[]> = {
  submitted: ["in_progress", "rejected"],
  in_progress: ["resolved", "rejected"],
  resolved: ["closed"],
  rejected: [],
  closed: [],
};

export function canTransition(from: Status, to: Status): boolean {
  return allowed[from]?.includes(to) ?? false;
}
