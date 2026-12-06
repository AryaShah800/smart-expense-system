import { Download } from "lucide-react";
import { PressableButton } from "../ui/Pressable";
import DateRangeSelect from "./DateRangeSelect";

interface DashboardHeaderProps {
  greeting: string;
  range: string;
  onRangeChange: (value: string) => void;
  onExport: () => void;
}

/** Desktop dashboard title row: greeting, PDF export and date range. */
export default function DashboardHeader({ greeting, range, onRangeChange, onExport }: DashboardHeaderProps) {
  return (
    <div className="dashboard-header-row">
      <div className="welcome-section">
        <h1>{greeting}</h1>
        <p className="dashboard-subtitle">Where your money went, and where this month is heading.</p>
      </div>

      <div className="header-actions">
        <PressableButton onClick={onExport} className="btn-export">
          <Download size={16} strokeWidth={1.75} aria-hidden="true" /> Export report
        </PressableButton>
        <div className="filter-wrapper">
          <DateRangeSelect value={range} onChange={onRangeChange} />
        </div>
      </div>
    </div>
  );
}
