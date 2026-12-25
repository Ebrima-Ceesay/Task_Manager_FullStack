import { NavLink, Outlet, useNavigate } from "react-router-dom";
import ProfileAvatar from "./ProfileAvatar";
import { useAuth } from "../context/useAuth";

export default function AppLayout() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const user = session?.user;
  const isAdmin = user?.role === "admin";

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink className="sidebar-brand" to="/" aria-label="TaskManager home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 6.5A1.5 1.5 0 0 1 6.5 5h7A1.5 1.5 0 0 1 15 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 13.5v-7ZM17 6.5A1.5 1.5 0 0 1 18.5 5h7A1.5 1.5 0 0 1 27 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5v-7ZM5 18.5A1.5 1.5 0 0 1 6.5 17h7a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 25.5v-7ZM17 18.5a1.5 1.5 0 0 1 1.5-1.5h7a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-7a1.5 1.5 0 0 1-1.5-1.5v-7Z" fill="currentColor" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>TaskManager</strong>
            <small>WORKSPACE</small>
          </span>
        </NavLink>

        <div className="sidebar-section-label">MENU</div>
        <nav className="sidebar-navigation" aria-label="Main navigation">
          <NavLink
            className={({ isActive }) => `sidebar-link${isActive ? " is-active" : ""}`}
            to={isAdmin ? "/admin/users" : "/tasks"}
          >
            {isAdmin ? (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m14-11a3 3 0 0 1 0 6m2 5v-1.5a3.5 3.5 0 0 0-2.5-3.36M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 5h11M8 12h11M8 19h11M4 5h.01M4 12h.01M4 19h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
            <span>{isAdmin ? "User directory" : "My tasks"}</span>
            <span className="sidebar-link-arrow" aria-hidden="true">›</span>
          </NavLink>
        </nav>

        <div className="sidebar-note">
          <span className="sidebar-note-mark" aria-hidden="true">✦</span>
          <p>Make room for your best work.</p>
          <span>One task at a time.</span>
        </div>

        <div className="sidebar-footer">TaskManager <span>•</span> Stay focused</div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-context">
            <span className="topbar-context-dot" aria-hidden="true" />
            <span>{isAdmin ? "ADMIN CONSOLE" : "PERSONAL WORKSPACE"}</span>
          </div>
          <div className="topbar-actions">
            {user && (
              <div className="profile-chip">
                <ProfileAvatar name={user.name} />
                <div className="profile-identity">
                  <span className="profile-name">{user.name}</span>
                  <span className="profile-role">{isAdmin ? "Administrator" : "Workspace member"}</span>
                </div>
              </div>
            )}
            <button className="btn btn-signout" onClick={handleSignOut}>
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M8 3H4.5A1.5 1.5 0 0 0 3 4.5v11A1.5 1.5 0 0 0 4.5 17H8m4-3 4-4-4-4m4 4H7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
