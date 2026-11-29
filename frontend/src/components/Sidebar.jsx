import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  ScanEye,
  History,
  Settings,
  CircleHelp,
  BrainCircuit
} from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={25} />
        </div>
        <div>
          <h2>RetinaAI</h2>
          <span>Intelligent Screening</span>
        </div>
      </div>

      <div className="nav-section">
        <p className="nav-label">WORKSPACE</p>

        <NavLink to="/" end className="nav-link">
          <LayoutDashboard size={19} />
          Dashboard
        </NavLink>

        <NavLink to="/scan" className="nav-link">
          <ScanEye size={19} />
          New Scan
        </NavLink>

        <NavLink to="/history" className="nav-link">
          <History size={19} />
          Scan History
        </NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <CircleHelp size={19} />
          
        </div>

        <div className="profile">
          <div className="avatar">DR</div>
          <div>
            
          </div>
        </div>
      </div>
    </aside>
  );
}