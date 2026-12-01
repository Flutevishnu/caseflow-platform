import { describe, expect, it } from "vitest";
import { userForRole } from "@/shared/auth/currentUser";
import type { Role } from "@/shared/auth/currentUser";
import { CATEGORY } from "./caseDto";
import type { Case } from "./case";
import { can } from "./permissions";
import type { Action } from "./permissions";

const caseWith = (status: Case["status"]): Case => ({
    id: "c-0001",
    reference: "CF-1001",
    title: "Cannot export report",
    description: "",
    status,
    priority: "medium",
    category: CATEGORY[0],
    customer: { id: "cu-1", name: "Acme", email: "ops@acme.example" },
    assigneeId: null,
    tags: [],
    createdAt: new Date("2026-09-14T09:12:00Z"),
    updatedAt: new Date("2026-09-14T09:12:00Z"),
    dueAt: null,
});

describe("can: role permissions", () => {
    it.each<[Role, Action, boolean]>([
        ["viewer", "read", true],
        ["viewer", "create", false],
        ["viewer", "edit", false],
        ["agent", "read", true],
        ["agent", "create", true],
        ["agent", "edit", true],
        ["agent", "close", false],
        ["agent", "reopen", false],
        ["admin", "create", true],
        ["admin", "edit", true],
    ])("%s %s -> %s", (role, action, expected) => {
        expect(can(userForRole(role), action)).toBe(expected);
    });
});

describe("can: case status rules", () => {
    it.each<[Role, Action, Case["status"], boolean]>([
        ["viewer", "change_status", "new", false],
        ["agent", "change_status", "new", true],
        ["agent", "change_status", "in_progress", true],
        ["agent", "change_status", "waiting_on_customer", true],
        ["agent", "change_status", "resolved", false],
        ["agent", "change_status", "closed", false],
        ["agent", "close", "resolved", false],
        ["agent", "reopen", "closed", false],
        ["admin", "close", "resolved", true],
        ["admin", "close", "in_progress", false],
        ["admin", "reopen", "resolved", true],
        ["admin", "reopen", "closed", true],
        ["admin", "reopen", "new", false],
    ])("%s %s on a %s case -> %s", (role, action, status, expected) => {
        expect(can(userForRole(role), action, caseWith(status))).toBe(expected);
    });
});
