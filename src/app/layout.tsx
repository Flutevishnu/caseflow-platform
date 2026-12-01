import { Alert } from "innovations-ui-kit"
import { Outlet, NavLink } from "react-router"
import { useOnlineStatus } from "@/shared/hooks/useOnlineStatus"
import "./layout.css"

export function Layout(){
    const online = useOnlineStatus()

    return(
        <div className="layout">
            <a className="skip" href="#main-content">Skip to content</a>
            <header className="header">
                <span className="brand">CaseFlow</span>
                <nav aria-label="Main" className="nav">
                    <NavLink to="/cases" end>Cases</NavLink>
                    <NavLink to="/cases/new">New case</NavLink>
                </nav>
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
