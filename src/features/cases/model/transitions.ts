import type { User } from "@/shared/auth/currentUser";
import type { Case } from "./case";
import { can } from "./permissions";
import type { Action } from "./permissions";

type Status = Case["status"];

const TRANSITIONS: Record<Status, readonly Status[]> = {
    new: ["in_progress"],
    in_progress: ["waiting_on_customer", "resolved"],
    waiting_on_customer: ["in_progress", "resolved"],
    resolved: ["closed", "in_progress"],
    closed: ["in_progress"],
};

export type Transition = { status: Status; label: string };

export function availableTransitions(user: User, current: Case): Transition[] {
    return TRANSITIONS[current.status].flatMap((target) => {
        const reopening = (current.status === "resolved" || current.status === "closed") && target === "in_progress";
        const closing = target === "closed";
        const action: Action = closing ? "close" : reopening ? "reopen" : "change_status";
        if (!can(user, action, current)) return [];

        const label = closing ? "Close case" : reopening ? "Reopen case" : `Mark ${target.replace(/_/g, " ")}`;
        return [{ status: target, label }];
    });
}
