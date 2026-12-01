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

async function readError(response: Response) {
    try {
        const body = await response.json();
        return body?.error?.message ?? `Request failed with status ${response.status}`;
    } catch {
        return `Request failed with status ${response.status}`;
    }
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
    if (!response.ok) throw new Error(await readError(response));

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
    if (!response.ok) throw new Error(await readError(response));
    return toCase(await response.json());
}

async function sendEscalation(method: "POST" | "DELETE", id: string, reason: string, userId: string): Promise<Case> {
    const response = await fetch(`/api/cases/${encodeURIComponent(id)}/escalation`, {
        method,
        headers: { "content-type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ reason }),
    });
    if (!response.ok) throw new Error(await readError(response));
    return toCase(await response.json());
}

export const escalateCase = (id: string, reason: string, userId: string) =>
    sendEscalation("POST", id, reason, userId);

export const deEscalateCase = (id: string, reason: string, userId: string) =>
    sendEscalation("DELETE", id, reason, userId);
