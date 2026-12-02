import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">SIS</span>
          <div>
            <div className="brand-title">Student Information System</div>
            <div className="brand-subtitle">React + FastAPI + PostgreSQL</div>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            All Students
          </NavLink>
          <NavLink
            to="/students/new"
            className={({ isActive }) => `nav-link nav-cta ${isActive ? "active" : ""}`}
          >
            + Add Student
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
