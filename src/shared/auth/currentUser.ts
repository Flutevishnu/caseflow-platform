import { createContext, useContext } from "react";

export type Role = "viewer" | "agent" | "admin";

export type User = { id: string; name: string; role: Role };

export const ROLES: readonly Role[] = ["viewer", "agent", "admin"];

export const USERS: User[] = [
    { id: "u-1", name: "Priya Shah", role: "admin" },
    { id: "u-2", name: "Marcus Lee", role: "agent" },
    { id: "u-3", name: "Sofia Romero", role: "agent" },
    { id: "u-4", name: "Tom Becker", role: "viewer" },
];

export function userForRole(role: Role): User {
    const user = USERS.find((candidate) => candidate.role === role);
    if (!user) throw new Error(`No seed user for role ${role}`);
    return user;
}

type CurrentUser = { user: User; setRole: (role: Role) => void };

export const CurrentUserContext = createContext<CurrentUser>({
    user: userForRole("viewer"),
    setRole: () => {},
});

export function useCurrentUser() {
    return useContext(CurrentUserContext);
}
