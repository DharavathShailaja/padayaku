
import { Link, useNavigate } from "react-router-dom";
import { getSavedUser } from "../api.js";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getSavedUser();

  function logout() {
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <Link className="brand" to="/">
        <span>♻</span> Smart Dustbin
      </Link>

      <nav>
        <Link to={
          user?.role === "ADMIN"
            ? "/admin-dashboard"
            : ["DEPARTMENT", "DEPT"].includes(
                String(user?.role).toUpperCase()
              )
              ? "/department-dashboard"
              : "/dashboard"
        }>
          Dashboard
        </Link>

        <Link to="/waste-detection">Waste Detection</Link>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </nav>
    </header>
  );
}
