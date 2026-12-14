import { NavLink, Outlet } from 'react-router-dom';

export default function MainLayout() {

    return (
        <div className="app-layout">

            <aside className="sidebar">

                <div className="brand">
                    InspectFlow
                </div>

                <div className="navigation-label">
                    WORKSPACE
                </div>

                <nav className="navigation">

                    <NavLink to="/" end>
                        Dashboard
                    </NavLink>

                    <NavLink to="/companies">
                        Companies
                    </NavLink>

                    <NavLink to="/templates">
                        Templates
                    </NavLink>

                    <NavLink to="/inspections">
                        Inspections
                    </NavLink>

                    <NavLink to="/reports">
                        Reports
                    </NavLink>

                </nav>

                <div className="sidebar-footer">
                    InspectFlow v0.1
                </div>

            </aside>

            <main className="main-content">
                <Outlet />
            </main>

        </div>
    );
}