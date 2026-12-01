import { CATEGORY } from "./caseDto";
import type { Case } from "./case";

export function makeCase(overrides: Partial<Case> = {}): Case {
    return {
        id: "c-0001",
        reference: "CF-1001",
        title: "Cannot export report",
        description: "",
        status: "new",
        priority: "medium",
        category: CATEGORY[0],
        customer: { id: "cu-1", name: "Acme", email: "ops@acme.example" },
        assigneeId: null,
        tags: [],
        createdAt: new Date("2026-09-14T09:12:00Z"),
        updatedAt: new Date("2026-09-14T09:12:00Z"),
        dueAt: null,
        escalation: null,
        ...overrides,
    };
}

export const escalated: Case["escalation"] = {
    reason: "Client threatening to churn",
    escalatedBy: "u-2",
    escalatedAt: new Date("2026-09-15T10:00:00Z"),
};
