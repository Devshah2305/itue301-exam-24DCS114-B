
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Package, LayoutDashboard, PlusCircle, Truck,
  LogOut, UserCircle, Menu, X
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Layout = () => {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isAgent = role === "agent" || role === "admin";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = isAgent
    ? [{ to: "/agent", label: "Agent Panel", icon: Truck }]
    : [
        { to: "/parcels", label: "My Parcels", icon: LayoutDashboard },
        { to: "/book", label: "Book a Parcel", icon: PlusCircle },
      ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon"><Package size={23} /></div>
          <span>SwiftParcel</span>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={19} />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="user-avatar">
              {(customer?.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <strong>{customer?.name || "User"}</strong>
              <span>{role || "Customer"}</span>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {menuOpen && <div className="sidebar-overlay" onClick={() => setMenuOpen(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="topbar-title">Courier Management</div>
          <div className="topbar-user">
            <UserCircle size={22} />
            <span>{customer?.name}</span>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
