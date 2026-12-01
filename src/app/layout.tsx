import { Alert, Select } from "innovations-ui-kit"
import { Outlet, NavLink } from "react-router"
import { useOnlineStatus } from "@/shared/hooks/useOnlineStatus"
import "./layout.css"
import { useCurrentUser } from "@/shared/auth/currentUser"
import type { Role } from "@/shared/auth/currentUser"

export function Layout(){
    const online = useOnlineStatus()
    const { user, setRole } = useCurrentUser()

    return(
        <div className="layout">
            <a className="skip" href="#main-content">Skip to content</a>
            <header className="header">
                <div className="brand_stack">
                    <span className="brand">CaseFlow</span>
                    <nav aria-label="Main" className="nav">
                        <NavLink to="/cases" end>Cases</NavLink>
                        <NavLink to="/cases/new">New case</NavLink>
                    </nav>
                </div>
        
                <Select
                    label="Role"
                    options={[ { label: "Viewer", value: "viewer" }, { label: "Agent", value: "agent" }, { label: "Admin", value: "admin" }]}
                    value={user.role}
                    onChange={(e) => setRole(e.target.value as Role)}
                />
            </header>
            {!online && (
                <Alert tone="warning" title="You are offline">
                    Data may be out of date and changes cannot be saved until you reconnect.
                </Alert>
            )}
            <main id="main-content" className="main">
                <Outlet />
            </main>
        </div>
    )
}
