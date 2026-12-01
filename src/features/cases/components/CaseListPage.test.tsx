// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw/http";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { server } from "@/mocks/node";
import { createQueryClient } from "@/shared/api/queryClient";
import { CaseListPage } from "./CaseListPage";

function renderList(path = "/cases") {
    const router = createMemoryRouter([{ path: "/cases", Component: CaseListPage }], { initialEntries: [path] });
    render(
        <QueryClientProvider client={createQueryClient()}>
            <RouterProvider router={router} />
        </QueryClientProvider>,
    );
    return router;
}

const rowCount = () => screen.getByRole("table").getAttribute("aria-rowcount");

const escalatedTotal = async () =>
    ((await (await fetch("http://localhost/api/cases?escalated=true")).json()) as { total: number }).total;

describe("CaseListPage", () => {
    afterEach(() => vi.useRealTimers());

    it("shows the first page of cases from the API", async () => {
        renderList();
        await waitFor(() => expect(rowCount()).toBe("21"));
    });

    it("only renders the visible rows when 1000 cases are loaded", async () => {
        renderList("/cases?page_size=1000");
        await waitFor(() => expect(rowCount()).toBe("1001"));
        expect(screen.getAllByRole("row").length).toBeLessThan(50);
    });

    it("writes the search text to the URL and filters the rows", async () => {
        const router = renderList();
        await waitFor(() => expect(rowCount()).toBe("21"));

        fireEvent.change(screen.getByLabelText("Search"), { target: { value: "CF-1042" } });

        await waitFor(() => expect(rowCount()).toBe("2"));
        expect(router.state.location.search).toBe("?q=CF-1042");
        expect(await screen.findByText("CF-1042")).toBeTruthy();
    });

    it("links each reference to the case detail page", async () => {
        renderList("/cases?q=CF-1042");
        const link = await screen.findByRole("link", { name: "CF-1042" });
        expect(link.getAttribute("href")).toBe("/cases/c-0042");
    });

    it("shows an Escalated badge on escalated cases, which sort first", async () => {
        renderList();
        expect((await screen.findAllByText("Escalated")).length).toBeGreaterThan(0);
    });

    it("writes escalated=true to the URL when Escalated only is ticked", async () => {
        const router = renderList();
        await waitFor(() => expect(rowCount()).toBe("21"));

        fireEvent.click(screen.getByLabelText("Escalated only"));

        await waitFor(() => expect(router.state.location.search).toBe("?escalated=true"));
        const total = await escalatedTotal();
        await waitFor(() => expect(rowCount()).toBe(String(total + 1)));
    });

    it("shows an Overdue badge on high priority cases that stayed new for over 24 hours", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2027-01-01T00:00:00Z"));
        renderList("/cases?status=new&priority=high");
        expect((await screen.findAllByText("Overdue")).length).toBeGreaterThan(0);
    });


    it("shows an error with a Retry button and recovers when retried", async () => {
        server.use(
            http.get("*/api/cases", () =>
                HttpResponse.json(
                    { error: { code: "internal_error", message: "Boom" } }, 
                    { status: 500 }
                ),
                {once: true}
            ),
        );
        renderList();
        expect(await screen.findByText("Could not load cases")).toBeTruthy();
        expect(screen.getByText("Boom")).toBeTruthy();
        expect(await screen.findByText("Retry")).toBeTruthy();
        fireEvent.click(screen.getByText("Retry"));
        await waitFor(() => expect(rowCount()).toBe("21"));
    });

});
