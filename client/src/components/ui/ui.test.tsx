import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import AnimatedNumber from "./AnimatedNumber";
import SegmentedTabs from "./SegmentedTabs";
import ProgressBar from "./ProgressBar";
import SuccessPop from "./SuccessPop";
import SpotlightCard from "./SpotlightCard";
import { PressableButton } from "./Pressable";
import { formatCurrency } from "../../utils/currencyFormatter";

const inr = (n: number) => formatCurrency(n, "INR");

describe("AnimatedNumber", () => {
  it("shows the formatted final value (animations are skipped in tests)", () => {
    render(<AnimatedNumber value={92704} format={inr} />);
    expect(screen.getByText("₹92,704")).toBeInTheDocument();
  });

  it("follows a new value and a new formatter", () => {
    const { rerender } = render(<AnimatedNumber value={100} format={inr} />);
    rerender(<AnimatedNumber value={2500} format={inr} />);
    expect(screen.getByText("₹2,500")).toBeInTheDocument();
    rerender(<AnimatedNumber value={2500} format={(n) => formatCurrency(n, "USD")} />);
    expect(screen.getByText("$2,500")).toBeInTheDocument();
  });

  it("uses tabular figures", () => {
    render(<AnimatedNumber value={5} format={inr} />);
    expect(screen.getByText("₹5")).toHaveClass("num");
  });
});

describe("SegmentedTabs", () => {
  function Harness({ onChange }: { onChange?: (v: string) => void }) {
    const [value, setValue] = useState<"all" | "expense" | "income">("all");
    return (
      <SegmentedTabs
        ariaLabel="Transaction type"
        layoutId="test-pill"
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange?.(v);
        }}
        options={[
          { value: "all", label: "All" },
          { value: "expense", label: "Expenses", activeClassName: "expense" },
          { value: "income", label: "Income" },
        ]}
      />
    );
  }

  it("marks the active option with aria-pressed and moves on click", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const group = screen.getByRole("group", { name: "Transaction type" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: "Expenses" }));
    expect(onChange).toHaveBeenCalledWith("expense");
    const expenses = screen.getByRole("button", { name: "Expenses" });
    expect(expenses).toHaveAttribute("aria-pressed", "true");
    expect(expenses).toHaveClass("active", "expense");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  });

  it("works from the keyboard", async () => {
    render(<Harness />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Expenses" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ProgressBar", () => {
  it("exposes progress to assistive tech", () => {
    render(<ProgressBar value={647} max={6000} label="Food budget used" />);
    const bar = screen.getByRole("progressbar", { name: "Food budget used" });
    expect(bar).toHaveAttribute("aria-valuenow", "11");
  });

  it.each([
    [500, 1000, "success"],
    [850, 1000, "warning"],
    [1200, 1000, "danger"],
  ])("spent %i of %i uses the %s tone", (value, max, tone) => {
    const { container } = render(<ProgressBar value={value} max={max} label="Budget" />);
    expect(container.querySelector(".progress-fill")).toHaveClass(tone);
  });

  it("caps at 100% and copes with a zero limit", () => {
    const { rerender } = render(<ProgressBar value={1500} max={1000} label="Budget" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    rerender(<ProgressBar value={10} max={0} label="Budget" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});

describe("SuccessPop", () => {
  it("announces the win only while shown", () => {
    const { rerender } = render(<SuccessPop show={false} label="Payment recorded" />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<SuccessPop show label="Payment recorded" />);
    expect(screen.getByRole("status")).toHaveTextContent("Payment recorded");
  });
});

describe("SpotlightCard and PressableButton", () => {
  it("render children and forward props", async () => {
    const onClick = vi.fn();
    render(
      <SpotlightCard data-testid="card" className="summary-card">
        <PressableButton onClick={onClick}>Save</PressableButton>
      </SpotlightCard>,
    );
    expect(screen.getByTestId("card")).toHaveClass("spotlight-card", "summary-card");
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
