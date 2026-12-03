import * as z from "zod";
import type { Case } from "../model/case";
import { mapCaseDto } from "../model/mapCaseDto";

const listResponseSchema = z.object({
    items: z.array(z.unknown()),
    page: z.number(),
    page_size: z.number(),
    total: z.number(),
});

export type CaseListParams = {
    q: string;
    status: string;
    priority: string;
    sort: string;
    page: number;
    pageSize?: number;
    escalated?: boolean;
    mockFail? : number;
    mockDelay? : number;
};

export type CaseListResult = {
    items: Case[];
    page: number;
    pageSize: number;
    total: number;
};

export class ApiError extends Error {
    status: number;
    fields: Record<string, string>;

    constructor(message: string, status: number, fields: Record<string, string> = {}) {
        super(message);
        this.status = status;
        this.fields = fields;
    }
}

async function readError(response: Response) {
    try {
        const body = await response.json();
        return new ApiError(
            body?.error?.message ?? `Request failed with status ${response.status}`,
            response.status,
            body?.error?.fields,
        );
    } catch {
        return new ApiError(`Request failed with status ${response.status}`, response.status);
    }
}

function mockQuery() {
    const page = new URLSearchParams(window.location.search);
    const query = new URLSearchParams();
    for (const key of ["mock_fail", "mock_delay"]) {
        const value = page.get(key);
        if (value) query.set(key, value);
    }
    return query.size ? `?${query}` : "";
}

export async function fetchCases(params: CaseListParams, signal?: AbortSignal): Promise<CaseListResult> {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.status) query.set("status", params.status);
    if (params.priority) query.set("priority", params.priority);
    query.set("sort", params.sort);
    query.set("page", String(params.page));
    query.set("page_size", String(params.pageSize ?? 20));
    if (params.escalated) query.set("escalated", "true");
    if (params.mockFail) query.set("mock_fail", String(params.mockFail));
    if (params.mockDelay) query.set("mock_delay", String(params.mockDelay));

    const response = await fetch(`/api/cases?${query}`, { signal });
    if (!response.ok) throw await readError(response);

    const body = listResponseSchema.parse(await response.json());
    return {
        items: body.items.map(mapCaseDto).filter((item): item is Case => item !== null),
        page: body.page,
        pageSize: body.page_size,
        total: body.total,
    };
}

function toCase(body: unknown): Case {
    const mapped = mapCaseDto(body);
    if (!mapped) throw new Error("The server returned an invalid case");
    return mapped;
}

export async function fetchCase(id: string, signal?: AbortSignal): Promise<Case> {
    const response = await fetch(`/api/cases/${encodeURIComponent(id)}`, { signal });
    if (!response.ok) throw await readError(response);
    return toCase(await response.json());
}

export type CaseChanges = Partial<Pick<Case, "title" | "description" | "priority" | "category" | "status">>;

export async function updateCase(id: string, changes: CaseChanges): Promise<Case> {
    const response = await fetch(`/api/cases/${encodeURIComponent(id)}${mockQuery()}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(changes),
    });
    if (!response.ok) throw await readError(response);
    return toCase(await response.json());
}

export type NewCase = Pick<Case, "title" | "description" | "priority" | "category"> & { customerId: string };

export async function createCase({ customerId, ...rest }: NewCase): Promise<Case> {
    const response = await fetch(`/api/cases${mockQuery()}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...rest, customer_id: customerId }),
    });
    if (!response.ok) throw await readError(response);
    return toCase(await response.json());
}

const customersSchema = z.array(z.object({ id: z.string(), name: z.string(), email: z.string() }));

export type Customer = z.infer<typeof customersSchema>[number];

export async function fetchCustomers(signal?: AbortSignal): Promise<Customer[]> {
    const response = await fetch("/api/customers", { signal });
    if (!response.ok) throw await readError(response);
    return customersSchema.parse(await response.json());
}

async function sendEscalation(method: "POST" | "DELETE", id: string, reason: string, userId: string): Promise<Case> {
    const response = await fetch(`/api/cases/${encodeURIComponent(id)}/escalation`, {
        method,
        headers: { "content-type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ reason }),
    });
    if (!response.ok) throw await readError(response);
    return toCase(await response.json());
}

export const escalateCase = (id: string, reason: string, userId: string) =>
    sendEscalation("POST", id, reason, userId);

export const deEscalateCase = (id: string, reason: string, userId: string) =>
    sendEscalation("DELETE", id, reason, userId);
