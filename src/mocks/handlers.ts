import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";
import { PRIORITY } from "@/features/cases";
import type { CaseDto } from "@/features/cases";
import { addCase, findCase, getCases, replaceCase, resetDb } from "./db";
import { createCaseSchema, escalationBodySchema, listQuerySchema, toFields, updateCaseSchema } from "./schemas";
import { customers, toIso, users } from "./seed";

const API = "*/api";

type Status = CaseDto["status"];

const TRANSITIONS: Record<Status, readonly Status[]> = {
    new: ["in_progress"],
    in_progress: ["waiting_on_customer", "resolved"],
    waiting_on_customer: ["in_progress", "resolved"],
    resolved: ["closed", "in_progress"],
    closed: ["in_progress"],
};

const FAILURES: Record<number, { code: string; message: string }> = {
    500: { code: "internal_error", message: "Something went wrong on the server" },
    404: { code: "not_found", message: "The requested resource was not found" },
    409: { code: "conflict", message: "The request conflicts with the current state" },
};

function errorResponse(status: number, code: string, message: string, fields?: Record<string, string>) {
    return HttpResponse.json({ error: { code, message, ...(fields && { fields }) } }, { status });
}

async function injectFaults(request: Request): Promise<Response | undefined> {
    const url = new URL(request.url);
    const delayMs = Number(request.headers.get("x-mock-delay") ?? url.searchParams.get("mock_delay"));
    if (delayMs > 0) await delay(delayMs);

    const failStatus = Number(request.headers.get("x-mock-fail") ?? url.searchParams.get("mock_fail"));
    const failure = FAILURES[failStatus];
    if (failure) return errorResponse(failStatus, failure.code, failure.message);
}

async function readJson(request: Request): Promise<unknown> {
    return request.clone().json().catch(() => null);
}

function userIdFrom(request: Request) {
    const id = request.headers.get("x-user-id");
    return users.some((user) => user.id === id) ? id : null;
}

export const handlers = [
    http.get(`${API}/cases`, async ({ request }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const parsed = listQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!parsed.success) {
            return errorResponse(400, "validation_failed", "Invalid query parameters", toFields(parsed.error));
        }
        const { page, page_size: pageSize, q, status: statuses, priority: priorities, escalated, sort } = parsed.data;
        const { field, descending } = sort;

        const matches = getCases().filter(
            (item) =>
                (statuses.length === 0 || statuses.includes(item.status)) &&
                (priorities.length === 0 || priorities.includes(item.priority)) &&
                (!escalated || item.escalation !== null) &&
                (q === "" || [item.reference, item.title, item.customer.name].some((value) => value.toLowerCase().includes(q))),
        );

        const compare = (a: CaseDto, b: CaseDto) => {
            const escalatedFirst = Number(b.escalation !== null) - Number(a.escalation !== null);
            if (escalatedFirst) return escalatedFirst;
            const result =
                field === "priority"
                    ? PRIORITY.indexOf(a.priority) - PRIORITY.indexOf(b.priority)
                    : a[field].localeCompare(b[field]);
            return (descending ? -result : result) || a.id.localeCompare(b.id);
        };
        const sorted = [...matches].sort(compare);
        const start = (page - 1) * pageSize;

        return HttpResponse.json({
            items: sorted.slice(start, start + pageSize),
            page,
            page_size: pageSize,
            total: sorted.length,
        });
    }),

    http.get<{ id: string }>(`${API}/cases/:id`, async ({ request, params }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const found = findCase(params.id);
        return found ? HttpResponse.json(found) : errorResponse(404, "not_found", "Case not found");
    }),

    http.post(`${API}/cases`, async ({ request }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const parsed = createCaseSchema.safeParse(await readJson(request));
        if (!parsed.success) {
            return errorResponse(400, "validation_failed", "Validation failed", toFields(parsed.error));
        }

        const { customer_id, ...data } = parsed.data;
        const customer = customers.find((item) => item.id === customer_id)!;
        const now = toIso(Date.now());
        const created = addCase((id, reference) => ({
            id,
            reference,
            tags: [],
            due_at: null,
            ...data,
            status: "new",
            assignee_id: null,
            customer: { ...customer },
            created_at: now,
            updated_at: now,
            escalation: null,
        }));
        return HttpResponse.json(created, { status: 201 });
    }),

    http.patch<{ id: string }>(`${API}/cases/:id`, async ({ request, params }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const existing = findCase(params.id);
        if (!existing) return errorResponse(404, "not_found", "Case not found");

        const parsed = updateCaseSchema.safeParse(await readJson(request));
        if (!parsed.success) {
            return errorResponse(400, "validation_failed", "Validation failed", toFields(parsed.error));
        }

        const changes = parsed.data;
        if (changes.status && changes.status !== existing.status && !TRANSITIONS[existing.status].includes(changes.status)) {
            return errorResponse(409, "invalid_transition", `Cannot change status from ${existing.status} to ${changes.status}`);
        }

        return HttpResponse.json(replaceCase({ ...existing, ...changes, updated_at: toIso(Date.now()) }));
    }),

    http.post<{ id: string }>(`${API}/cases/:id/escalation`, async ({ request, params }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const existing = findCase(params.id);
        if (!existing) return errorResponse(404, "not_found", "Case not found");

        const parsed = escalationBodySchema.safeParse(await readJson(request));
        if (!parsed.success) {
            return errorResponse(400, "validation_failed", "Validation failed", toFields(parsed.error));
        }

        const userId = userIdFrom(request);
        if (!userId) return errorResponse(400, "validation_failed", "Missing or unknown X-User-Id header");

        if (existing.status === "closed") {
            return errorResponse(409, "invalid_state", "Closed cases cannot be escalated");
        }
        if (existing.escalation) return errorResponse(409, "already_escalated", "The case is already escalated");

        const now = toIso(Date.now());
        return HttpResponse.json(
            replaceCase({
                ...existing,
                escalation: { reason: parsed.data.reason, escalated_by: userId, escalated_at: now },
                updated_at: now,
            }),
        );
    }),

    http.delete<{ id: string }>(`${API}/cases/:id/escalation`, async ({ request, params }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        const existing = findCase(params.id);
        if (!existing) return errorResponse(404, "not_found", "Case not found");

        const parsed = escalationBodySchema.safeParse(await readJson(request));
        if (!parsed.success) {
            return errorResponse(400, "validation_failed", "Validation failed", toFields(parsed.error));
        }

        if (!existing.escalation) return errorResponse(409, "not_escalated", "The case is not escalated");

        return HttpResponse.json(replaceCase({ ...existing, escalation: null, updated_at: toIso(Date.now()) }));
    }),

    http.get(`${API}/users`, async ({ request }) => {
        const injected = await injectFaults(request);
        return injected ?? HttpResponse.json(users);
    }),

    http.get(`${API}/customers`, async ({ request }) => {
        const injected = await injectFaults(request);
        return injected ?? HttpResponse.json(customers);
    }),

    http.post(`${API}/test/reset`, async ({ request }) => {
        const injected = await injectFaults(request);
        if (injected) return injected;

        resetDb();
        return new HttpResponse(null, { status: 204 });
    }),
];
