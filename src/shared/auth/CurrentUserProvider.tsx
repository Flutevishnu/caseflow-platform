import { CurrentUserContext, userForRole } from "./currentUser";
import type { Role } from "./currentUser";
import { useState, useMemo } from "react";
import type { ReactNode } from "react";

export function CurrentUserProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>("viewer");
    const value = useMemo(() => ({ user: userForRole(role), setRole }), [role]);
    return (
        <CurrentUserContext.Provider value={value}>
            {children}
        </CurrentUserContext.Provider>
    )
}