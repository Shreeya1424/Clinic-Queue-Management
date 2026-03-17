import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = {
  admin: [
    { to: "/admin/clinic", label: "Clinic" },
    { to: "/admin/users", label: "Users" },
  ],
  patient: [
    { to: "/appointments", label: "Appointments" },
    { to: "/appointments/book", label: "Book" },
    { to: "/prescriptions", label: "Prescriptions" },
    { to: "/reports", label: "Reports" },
  ],
  receptionist: [
    { to: "/queue", label: "Queue" },
  ],
  doctor: [
    { to: "/doctor/queue", label: "My Queue" },
  ],
};

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role?.toLowerCase() || "patient";
  const items = navItems[role] || navItems.patient;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const logoTo = items[0]?.to || "/admin/clinic";

  return (
    <header className="top-header">
      <div className="header-left">
        <NavLink to={logoTo} className="header-logo">csm_frontend</NavLink>
        <nav className="header-nav">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `header-link${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="header-right">
        <span className="header-user">{user?.name || "User"} ({role})</span>
        <button className="btn btn-sm btn-secondary" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
};

export default Header;
