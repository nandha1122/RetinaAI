
import { Link } from "react-router-dom";
import {
  ScanEye,
  History,
  BrainCircuit,
  ArrowUpRight,
  ShieldCheck,
  Upload,
  Activity,
  Image,
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="page-content">

      {/* Welcome Section */}
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="eyebrow">
            AI-POWERED RETINAL ANALYSIS
          </span>

          <h2>Welcome to RetinaAI</h2>

          <p>
            An intelligent retinal screening workspace
            designed to support fundus image analysis
            through deep learning technology.
          </p>

          <Link to="/scan" className="primary-button">
            <ScanEye size={18} />
            Start New Scan
            <ArrowUpRight size={17} />
          </Link>

          <div className="hero-caption">
            <ShieldCheck size={15} />
            Secure image upload interface
          </div>
        </div>

        <div className="welcome-graphic">
          <BrainCircuit size={115} strokeWidth={1} />
        </div>
      </section>

      {/* Overview */}
      <div className="section-heading">
        <div>
          <h3>Workspace Overview</h3>
          <p>Monitor your retinal screening workspace.</p>
        </div>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon teal">
            <ScanEye size={23} />
          </div>
          <span>Total Scans</span>
          <h2>—</h2>
          <small>No scans recorded yet</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <History size={23} />
          </div>
          <span>Recent Scans</span>
          <h2>—</h2>
          <small>Recent activity will appear here</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <BrainCircuit size={23} />
          </div>
          <span>Trained Model Files</span>
          <h2>02</h2>
          <small>ResNet50 and EfficientNet-B0</small>
        </div>

      </div>

      {/* Lower Dashboard */}
      <div className="bottom-grid">

        <section className="content-card">
          <div className="card-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Get started with your screening workspace.</p>
            </div>
            <Activity size={20} color="#13a895" />
          </div>

          <Link to="/scan" className="action-row">
            <div className="action-icon teal">
              <Upload size={21} />
            </div>

            <div>
              <strong>Upload Retinal Image</strong>
              <p>Select and preview a fundus image.</p>
            </div>

            <ChevronRight size={19} />
          </Link>

          <Link to="/history" className="action-row">
            <div className="action-icon blue">
              <Image size={21} />
            </div>

            <div>
              <strong>View Scan History</strong>
              <p>Access your previous screening records.</p>
            </div>

            <ChevronRight size={19} />
          </Link>
        </section>

        <section className="content-card system-card">
          <div className="system-card-icon">
            <ShieldCheck size={28} />
          </div>

          <h3>RetinaAI Workspace</h3>

          <p>
            Your retinal screening interface is ready
            for image uploads and frontend testing.
            Model prediction integration is a separate
            next step.
          </p>

          <div className="system-tag">
            FRONTEND PREVIEW
          </div>
        </section>

      </div>

      {/* Workflow */}
      <section className="content-card workflow-card">
        <div className="card-heading">
          <div>
            <h3>How RetinaAI Works</h3>
            <p>Your retinal screening workflow.</p>
          </div>
        </div>

        <div className="workflow-steps">
          <div className="workflow-step">
            <div className="workflow-number">01</div>
            <strong>Upload Image</strong>
            <p>Select a retinal fundus image.</p>
          </div>

          <div className="workflow-step">
            <div className="workflow-number">02</div>
            <strong>Image Analysis</strong>
            <p>Connect your trained model.</p>
          </div>

          <div className="workflow-step">
            <div className="workflow-number">03</div>
            <strong>View Results</strong>
            <p>Display prediction results.</p>
          </div>
        </div>
      </section>

      <p className="disclaimer">
        RetinaAI is a research prototype. Its outputs
        should not replace professional ophthalmic diagnosis.
      </p>

    </div>
  );
}
