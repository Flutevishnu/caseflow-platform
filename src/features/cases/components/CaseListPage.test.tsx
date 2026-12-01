// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw/http";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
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

describe("CaseListPage", () => {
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
