import { RANGE_OPTIONS } from "./dateRange";

interface DateRangeSelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function DateRangeSelect({ value, onChange, className }: DateRangeSelectProps) {
  return (
    <select
      aria-label="Date range"
      className={["range-dropdown", className].filter(Boolean).join(" ")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {RANGE_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
