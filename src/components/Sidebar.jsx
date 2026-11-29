
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function getLoggedInUser() {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : {};
  } catch (error) {
    console.error("Unable to read user details:", error);
    return {};
  }
}

function Sidebar() {
  const [showAccount, setShowAccount] = useState(false);
  const navigate = useNavigate();

  const user = getLoggedInUser();

  const userName =
    user.name ||
    user.fullName ||
    user.username ||
    user.email ||
    "User";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0))
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const menuItems = [
    { name: "Dashboard", icon: "▦", path: "/dashboard" },
    { name: "My Dustbins", icon: "♻", path: "/my-dustbins" },
    { name: "Scan QR", icon: "▣", path: "/scanner" },
    { name: "Waste Reports", icon: "▤", path: "/waste-reports" },
    { name: "Complaints", icon: "☎", path: "/complaints" },
  ];

  const openPage = (path) => {
    setShowAccount(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <span>♻</span>
        <div>
          <h2>SmartBin</h2>
          <small>Waste Management</small>
        </div>
      </div>

      <p className="menu-heading">MENU</p>

      {/* Sidebar Navigation */}
      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "menu-item active" : "menu-item"
            }
          >
            <span className="menu-icon">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* User Account Bottom Section */}
      <div className="sidebar-account">

        {/* Dropdown */}
        {showAccount && (
          <div className="account-dropdown">

            <button onClick={() => openPage("/profile")}>
              <span>👤</span>
              Profile
            </button>

            <button onClick={() => openPage("/settings")}>
              <span>⚙</span>
              Settings
            </button>

            <button onClick={() => openPage("/help")}>
              <span>ⓘ</span>
              Help
            </button>

            <hr className="dropdown-divider" />

            <button onClick={handleLogout}>
              <span>⇥</span>
              Logout
            </button>

          </div>
        )}

        {/* Registered Username */}
        <button
          className="account-button"
          onClick={() => setShowAccount((previous) => !previous)}
        >
          <div className="account-avatar">
            {initials}
          </div>

          <div className="account-details">
            <strong>{userName}</strong>
            <small>Free</small>
          </div>

          <span className="account-arrow">
            {showAccount ? "⌄" : "›"}
          </span>
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;
