export interface DueBadge {
  text: string;
  class: "due-urgent" | "due-soon" | "due-normal";
}

/** Plain-words label for a schedule's next due date, relative to today (local days). */
export function getDueBadge(dueDateStr: string | undefined): DueBadge | null {
  if (!dueDateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { text: "Due today (processing)", class: "due-urgent" };
  if (diffDays === 0) return { text: "Due today", class: "due-urgent" };
  if (diffDays === 1) return { text: "Due tomorrow", class: "due-soon" };
  if (diffDays <= 7) return { text: `Due in ${diffDays} days`, class: "due-soon" };
  return {
    text: due.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    class: "due-normal",
  };
}
