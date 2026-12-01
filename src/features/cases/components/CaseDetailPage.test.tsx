// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { createQueryClient } from "@/shared/api/queryClient";
import { CurrentUserContext, userForRole } from "@/shared/auth/currentUser";
import type { Role } from "@/shared/auth/currentUser";
import { CaseDetailPage } from "./CaseDetailPage";

const API = "http://localhost/api";
const REASON = "Client is at risk of leaving";

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
    fetch(`${API}${path}`, {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify(body),
    });

async function createCase() {
    const response = await post("/cases", {
        title: "Printer on floor two is offline",
        description: "Nobody can print since this morning.",
        priority: "high",
        category: "bug",
        customer_id: "cust-7",
    });
    return ((await response.json()) as { id: string }).id;
}

const escalateViaApi = (id: string) => post(`/cases/${id}/escalation`, { reason: REASON }, { "x-user-id": "u-2" });

function renderDetail(id: string, role: Role) {
    const router = createMemoryRouter([{ path: "/cases/:id", Component: CaseDetailPage }], {
        initialEntries: [`/cases/${id}`],
    });
    render(
        <QueryClientProvider client={createQueryClient()}>
            <CurrentUserContext.Provider value={{ user: userForRole(role), setRole: () => {} }}>
                <RouterProvider router={router} />
            </CurrentUserContext.Provider>
        </QueryClientProvider>,
    );
}

const loaded = () => screen.findByRole("heading", { name: /^Case CF-/ });
const button = (name: string) => screen.queryByRole("button", { name });
const type = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("CaseDetailPage escalation", () => {
    it("never shows escalate or de-escalate to a viewer", async () => {
        renderDetail(await createCase(), "viewer");
        await loaded();
        expect(button("Escalate")).toBeNull();
        expect(button("De-escalate")).toBeNull();
    });

    it("lets an agent escalate with a reason, then shows the escalation", async () => {
        renderDetail(await createCase(), "agent");
        await loaded();

        type("Escalation reason", REASON);
        fireEvent.click(screen.getByRole("button", { name: "Escalate" }));

        expect(await screen.findByText(new RegExp(REASON))).toBeTruthy();
        expect(button("Escalate")).toBeNull();
        expect(button("De-escalate")).toBeNull();
    });

    it("rejects a reason shorter than 10 characters and sends nothing", async () => {
        const id = await createCase();
        renderDetail(id, "agent");
        await loaded();

        type("Escalation reason", "short");
        fireEvent.click(screen.getByRole("button", { name: "Escalate" }));

        expect(await screen.findByText("Enter at least 10 characters")).toBeTruthy();
        const body = await (await fetch(`${API}/cases/${id}`)).json();
        expect(body.escalation).toBeNull();
    });

    it("lets an admin de-escalate with a reason", async () => {
        const id = await createCase();
        await escalateViaApi(id);
        renderDetail(id, "admin");
        expect(await screen.findByText(new RegExp(REASON))).toBeTruthy();

        type("De-escalation reason", "The client confirmed all is well");
        fireEvent.click(screen.getByRole("button", { name: "De-escalate" }));

        await waitFor(() => expect(screen.queryByText(new RegExp(REASON))).toBeNull());
        expect(button("Escalate")).not.toBeNull();
    });

    it("does not offer escalation on a closed case", async () => {
        const closed = (await (await fetch(`${API}/cases?status=closed&page_size=1`)).json()).items[0];
        renderDetail(closed.id, "admin");
        await loaded();
        expect(button("Escalate")).toBeNull();
    });
});
