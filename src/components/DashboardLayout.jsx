
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import "./DashboardLayout.css";

export default function DashboardLayout() {
  return (
    <div className="sd-app-layout">
      <Sidebar />

      <div className="sd-main-content">
        <Outlet />
      </div>
    </div>
  );
}
