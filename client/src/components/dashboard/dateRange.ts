/** Dashboard date-range choices, shared by the range picker and summary text. */
export const RANGE_OPTIONS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "180d", label: "Last 6 months" },
  { value: "365d", label: "Last 1 year" },
  { value: "all", label: "All time" },
] as const;

/** Lower-case phrase for a range, e.g. "last 90 days", for use inside sentences. */
export function rangePhrase(range: string): string {
  const label = RANGE_OPTIONS.find((o) => o.value === range)?.label ?? "All time";
  return label.charAt(0).toLowerCase() + label.slice(1);
}
