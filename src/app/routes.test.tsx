// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/shared/api/queryClient";
import { Layout } from "./layout";
import { RouteErrorBoundary } from "./RouteErrorBoundary";
import { routes } from "./routes";

function renderAt(path: string) {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    render(
        <QueryClientProvider client={createQueryClient()}>
            <RouterProvider router={router} />
        </QueryClientProvider>,
    );
    return router;
}

describe("routes", () => {
    it("redirects / to /cases", async () => {
        const router = renderAt("/");
        await screen.findByRole("heading", { name: "Cases" });
        expect(router.state.location.pathname).toBe("/cases");
    });

    it("renders the new case page at /cases/new", async () => {
        renderAt("/cases/new");
        expect(await screen.findByRole("heading", { name: "New Case Page" })).toBeTruthy();
    });

    it("renders the detail page at /cases/:id", async () => {
        renderAt("/cases/c-0042");
        expect(await screen.findByRole("heading", { name: "case Detail page" })).toBeTruthy();
    });

    it("shows the 404 page with a link back to /cases for unknown URLs", async () => {
        renderAt("/does-not-exist");
        expect(await screen.findByRole("heading", { name: "Page Not found" })).toBeTruthy();
        expect(screen.getByRole("link", { name: "Return to cases" }).getAttribute("href")).toBe("/cases");
    });

    it("shows the error fallback inside the layout when a page crashes", async () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        function BrokenPage(): never {
            throw new Error("Boom");
        }
        const router = createMemoryRouter(
            [
                {
                    path: "/",
                    Component: Layout,
                    children: [
                        { ErrorBoundary: RouteErrorBoundary, children: [{ path: "broken", Component: BrokenPage }] },
                    ],
                },
            ],
            { initialEntries: ["/broken"] },
        );
        render(<RouterProvider router={router} />);

        expect(await screen.findByText(/Boom/)).toBeTruthy();
        expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
        consoleError.mockRestore();
    });
});
