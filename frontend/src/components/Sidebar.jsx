import { NavLink } from 'react-router-dom';
import { resources, groups } from '../config/resources';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">UM</span>
        <div className="brand-text">
          <strong>User Mgmt</strong>
          <small>RBAC + ABAC</small>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className="nav-link">
          <span className="nav-icon">🏠</span> Dashboard
        </NavLink>

        {groups.map((group) => (
          <div className="nav-group" key={group}>
            <p className="nav-group-title">{group}</p>
            {resources
              .filter((r) => r.group === group)
              .map((r) => (
                <NavLink
                  key={r.key}
                  to={`/resources/${r.key}`}
                  className="nav-link"
                >
                  <span className="nav-icon">{r.icon}</span> {r.title}
                </NavLink>
              ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <small>Learning project</small>
      </div>
    </aside>
  );
}
