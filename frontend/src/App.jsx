
import { Routes, Route, Navigate } from "react-router-dom";

// Components
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

// Pages
import Dashboard from "./pages/Dashboard";
import NewScan from "./pages/Newscan";
import ScanHistory from "./pages/ScanHistory";

// Styling
import "./App.css";

// Main Application Layout
function AppLayout() {
  return (
    <div className="app-layout">

      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content */}
      <main className="main-area">

        <Routes>

          {/* Dashboard Page */}
          <Route
            path="/"
            element={
              <>
                <Header
                  title="Dashboard"
                  subtitle="Overview of your retinal screening workspace"
                />

                <Dashboard />
              </>
            }
          />

          {/* New Scan Page */}
          <Route
            path="/scan"
            element={
              <>
                <Header
                  title="New Scan"
                  subtitle="Upload and analyze retinal fundus images"
                />

                <NewScan />
              </>
            }
          />

          {/* Scan History Page */}
          <Route
            path="/history"
            element={
              <>
                <Header
                  title="Scan History"
                  subtitle="Review your previous screening records"
                />

                <ScanHistory />
              </>
            }
          />

          {/* Redirect Invalid Routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </main>
    </div>
  );
}

// Root Application
export default function App() {
  return <AppLayout />;
}
