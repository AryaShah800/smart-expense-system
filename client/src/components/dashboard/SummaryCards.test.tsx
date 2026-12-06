import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import SummaryCards from "./SummaryCards";
import { rangePhrase } from "./dateRange";
import { renderWithProviders } from "../../test/utils";
import { user } from "../../test/fixtures";

describe("SummaryCards", () => {
  it("shows every KPI in the user's currency, with the range under the hero balance", () => {
    renderWithProviders(
      <SummaryCards income={1500} expense={400} balance={1100} projection={620} rangePhrase={rangePhrase("30d")} />,
      { preloadedState: { auth: { user: { ...user, currency: "USD" } } } },
    );
    expect(screen.getByText("$1,100")).toBeInTheDocument();
    expect(screen.getByText("$1,500")).toBeInTheDocument();
    expect(screen.getByText("$400")).toBeInTheDocument();
    expect(screen.getByText("$620")).toBeInTheDocument();
    expect(screen.getByText("Income minus expenses, last 30 days")).toBeInTheDocument();
  });

  it("describes all-time and unknown ranges sensibly", () => {
    expect(rangePhrase("all")).toBe("all time");
    expect(rangePhrase("365d")).toBe("last 1 year");
    expect(rangePhrase("nonsense")).toBe("all time");
  });
});
