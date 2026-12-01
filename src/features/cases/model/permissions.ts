import type { Role, User } from "@/shared/auth/currentUser";
import type { Case } from "./case";

export type Action =
    | "read"
    | "create"
    | "edit"
    | "change_status"
    | "close"
    | "reopen"
    | "escalate"
    | "de_escalate";

const ALLOWED: Record<Role, readonly Action[]> = {
    viewer: ["read"],
    agent: ["read", "create", "edit", "change_status", "escalate"],
    admin: ["read", "create", "edit", "change_status", "close", "reopen", "escalate", "de_escalate"],
};

function fitsCase(action: Action, current: Case): boolean {
    switch (action) {
        case "close":
            return current.status === "resolved";
        case "reopen":
            return current.status === "resolved" || current.status === "closed";
        case "change_status":
            return current.status !== "resolved" && current.status !== "closed";
        case "escalate":
            return current.status !== "closed" && current.escalation === null;
        case "de_escalate":
            return current.escalation !== null;
        default:
            return true;
    }
}

export function can(user: User, action: Action, current?: Case): boolean {
    if (!ALLOWED[user.role].includes(action)) {
        return false;
    }
    return current ? fitsCase(action, current) : true;
}
