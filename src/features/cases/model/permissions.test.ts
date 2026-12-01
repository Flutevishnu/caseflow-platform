import { describe, expect, it } from "vitest";
import { userForRole } from "@/shared/auth/currentUser";
import type { Role } from "@/shared/auth/currentUser";
import type { Case } from "./case";
import { escalated, makeCase } from "./case.fixture";
import { can } from "./permissions";
import type { Action } from "./permissions";

const caseWith = (status: Case["status"]) => makeCase({ status });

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

describe("can: escalation", () => {
    it.each<[string, Role, Action, Partial<Case>, boolean]>([
        ["an agent can escalate an open case", "agent", "escalate", { status: "new" }, true],
        ["a viewer cannot escalate", "viewer", "escalate", { status: "new" }, false],
        ["nobody can escalate a closed case", "admin", "escalate", { status: "closed" }, false],
        ["an escalated case cannot be escalated again", "agent", "escalate", { escalation: escalated }, false],
        ["an admin can de-escalate", "admin", "de_escalate", { escalation: escalated }, true],
        ["an agent cannot de-escalate", "agent", "de_escalate", { escalation: escalated }, false],
        ["a case that is not escalated cannot be de-escalated", "admin", "de_escalate", { escalation: null }, false],
    ])("%s", (_name, role, action, overrides, expected) => {
        expect(can(userForRole(role), action, makeCase(overrides))).toBe(expected);
    });
});
