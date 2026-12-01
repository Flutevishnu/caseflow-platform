import type { Case } from "./case";

const OVERDUE_AFTER_MS = 24 * 60 * 60 * 1000;

export function isOverdue(current: Case, now: Date = new Date()): boolean {
    return (
        (current.priority === "high" || current.priority === "urgent") &&
        current.status === "new" &&
        now.getTime() - current.createdAt.getTime() > OVERDUE_AFTER_MS
    );
}
