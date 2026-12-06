import { describe, expect, it, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import AddTransaction from "./AddTransaction";
import api from "../api/axios";
import { renderWithProviders } from "../test/utils";
import type { Category } from "../types/models";

vi.mock("../api/axios", async () => {
  const actual = await vi.importActual<typeof import("../api/axios")>("../api/axios");
  return { ...actual, default: { get: vi.fn(), post: vi.fn() } };
});

const categories: Category[] = [
  { _id: "c1", name: "Food", type: "expense", user: null, icon: "", color: "", createdAt: "" },
  { _id: "c2", name: "Salary", type: "income", user: null, icon: "", color: "", createdAt: "" },
];

describe("AddTransaction", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset().mockResolvedValue({ data: categories });
  });

  it("starts as income with the first income category from the URL", async () => {
    renderWithProviders(<AddTransaction />, { route: "/add-transaction?type=income" });

    expect(screen.getByRole("button", { name: "Income" })).toHaveClass("active");
    expect(screen.getByRole("button", { name: "Expense" })).not.toHaveClass("active");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("c2"));
    expect(screen.getByRole("option", { name: "Salary" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Food" })).not.toBeInTheDocument();
  });

  it.each(["?type=bogus", "?type=expense", ""])("starts as expense for %s", async (search) => {
    renderWithProviders(<AddTransaction />, { route: `/add-transaction${search}` });

    expect(screen.getByRole("button", { name: "Expense" })).toHaveClass("active");
    expect(screen.getByRole("button", { name: "Income" })).not.toHaveClass("active");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("c1"));
    expect(screen.queryByRole("option", { name: "Salary" })).not.toBeInTheDocument();
  });

  it("saves, celebrates with a status message, then opens the expenses list", async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockReset().mockResolvedValue({ data: {} });
    renderWithProviders(
      <Routes>
        <Route path="/add-transaction" element={<AddTransaction />} />
        <Route path="/expenses" element={<p>Expenses list</p>} />
      </Routes>,
      { route: "/add-transaction" }
    );
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Category" })).toHaveValue("c1"));

    await user.type(screen.getByLabelText("Amount"), "250");
    await user.click(screen.getByRole("button", { name: "Save Transaction" }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith("/transactions", expect.objectContaining({ amount: 250, type: "expense", categoryId: "c1" }))
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Expense saved");
    // Saving again is blocked while the checkmark shows.
    for (const button of screen.getAllByRole("button", { name: "Saved" })) expect(button).toBeDisabled();
    expect(await screen.findByText("Expenses list", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
  });
});
