// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { createQueryClient } from "@/shared/api/queryClient";
import { CurrentUserContext, userForRole } from "@/shared/auth/currentUser";
import type { Role } from "@/shared/auth/currentUser";
import { CaseDetailPage } from "./CaseDetailPage";
import { CaseNewPage } from "./CaseNewPage";

function renderNew(role: Role) {
    const router = createMemoryRouter(
        [
            { path: "/cases/new", Component: CaseNewPage },
            { path: "/cases/:id", Component: CaseDetailPage },
        ],
        { initialEntries: ["/cases/new"] },
    );
    render(
        <QueryClientProvider client={createQueryClient()}>
            <CurrentUserContext.Provider value={{ user: userForRole(role), setRole: () => {} }}>
                <RouterProvider router={router} />
            </CurrentUserContext.Provider>
        </QueryClientProvider>,
    );
}

const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("CaseNewPage", () => {
    it("does not let a viewer create a case", () => {
        renderNew("viewer");
        expect(screen.getByText("Your role cannot create cases.")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Create case" })).toBeNull();
    });

    it("creates a case and opens its detail page", async () => {
        renderNew("agent");
        await screen.findByRole("option", { name: "Northwind Health" });

        type("Title", "Printer on floor two is offline");
        type("Customer", "cust-7");
        fireEvent.click(screen.getByRole("button", { name: "Create case" }));

        expect(await screen.findByRole("heading", { name: /^Case CF-/ })).toBeTruthy();
    });

    it("shows the server's field errors for invalid input", async () => {
        renderNew("agent");
        await screen.findByRole("option", { name: "Northwind Health" });

        fireEvent.click(screen.getByRole("button", { name: "Create case" }));

        expect(await screen.findByText("Enter at least 5 characters")).toBeTruthy();
    });
});
