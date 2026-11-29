import { Bell, ShieldCheck } from "lucide-react";

export default function Header({ title, subtitle }) {
  return (
    <header className="top-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="header-actions">
        <div className="system-status">
          <span className="status-dot"></span>
          System Ready
        </div>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <div className="security-icon">
          <ShieldCheck size={21} />
        </div>
      </div>
    </header>
  );
}