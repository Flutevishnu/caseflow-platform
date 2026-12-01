import type { Role, User } from "@/shared/auth/currentUser";
import type { Case } from "./case";

export type Action = "read" | "create" | "edit" | "change_status" | "close" | "reopen";
const ALLOWED: Record<Role, readonly Action[]> = {
    viewer: ["read"],
    agent: ["read", "create", "edit", "change_status"],
    admin: ["read", "create", "edit", "change_status", "close", "reopen"],
}


function fitsStatus(action: Action, status: Case["status"]): boolean{
    switch(action) {
        case "close":
            return status === "resolved";
        case "reopen":
            return status === "resolved" || status === "closed";
        case "change_status":
            return status !== "resolved" && status !== "closed";
        default:
            return true; 
    }
}

export function can(user: User, action: Action, current?: Case): boolean {
    if(!ALLOWED[user.role].includes(action)) {
        return false;
    }
    return current ? fitsStatus(action, current.status) : true;
} 