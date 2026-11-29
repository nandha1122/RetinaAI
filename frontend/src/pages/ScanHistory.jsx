
import { useEffect, useState } from "react";
import {
  History,
  RefreshCw,
  ScanEye,
  CalendarDays,
  Image as ImageIcon
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function ScanHistory() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/history`);

      if (!response.ok) {
        throw new Error("Unable to load scan history.");
      }

      const data = await response.json();
      setScans(data.scans || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="page-content">

      <div className="page-intro">
        <span className="eyebrow">PATIENT RECORDS</span>
        <h2>Scan History</h2>
        <p>View previously analysed retinal images and AI results.</p>
      </div>

      <div className="content-card" style={{ marginTop: "20px" }}>

        <div className="card-heading">
          <div>
            <h3>Previous Scans</h3>
            <p>
              {scans.length} saved scan{scans.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            className="primary-button"
            onClick={fetchHistory}
            disabled={loading}
            style={{ width: "auto" }}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ marginTop: "24px" }}>Loading scan history...</p>
        ) : error ? (
          <div className="info-card" style={{ marginTop: "20px" }}>
            <strong>Unable to load history</strong>
            <p>{error}</p>
          </div>
        ) : scans.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 15px" }}>
            <History
              size={42}
              style={{ margin: "0 auto 15px", color: "#159e91" }}
            />
            <h3>No scans available</h3>
            <p style={{ marginTop: "8px" }}>
              Your completed retinal scans will appear here automatically.
            </p>
          </div>
        ) : (
          <div style={{ marginTop: "24px" }}>

            {scans.map((scan) => (
              <div
                key={scan.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "100px minmax(0, 1fr)",
                  gap: "18px",
                  padding: "18px 0",
                  borderBottom: "1px solid #e8eef0"
                }}
              >
                <img
                  src={`${API_URL}${scan.image_url}`}
                  alt="Retinal scan"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "10px"
                  }}
                />

                <div style={{ minWidth: 0 }}>
                  <h3>{scan.predicted_class}</h3>

                  <p style={{ marginTop: "7px" }}>
                    Confidence: <strong>{scan.confidence}%</strong>
                  </p>

                  <p style={{ marginTop: "7px", fontSize: "13px" }}>
                    <CalendarDays
                      size={14}
                      style={{
                        display: "inline",
                        verticalAlign: "middle",
                        marginRight: "5px"
                      }}
                    />
                    {formatDate(scan.created_at)}
                  </p>

                  <p style={{ marginTop: "7px", fontSize: "13px" }}>
                    Scan ID: #{scan.id}
                  </p>

                  <details style={{ marginTop: "12px" }}>
                    <summary style={{ cursor: "pointer", fontWeight: 600 }}>
                      View scan details
                    </summary>

                    <div style={{ marginTop: "14px" }}>
                      <strong>Class probabilities</strong>

                      {Object.entries(scan.probabilities).map(
                        ([name, value]) => (
                          <p key={name} style={{ marginTop: "7px" }}>
                            {name}: {value}%
                          </p>
                        )
                      )}

                      <p style={{ marginTop: "12px" }}>
                        Border Activation Ratio:{" "}
                        <strong>
                          {scan.border_activation_ratio_percent}%
                        </strong>
                      </p>

                      <h4 style={{ marginTop: "18px" }}>
                        Grad-CAM Explanation
                      </h4>

                      <img
                        src={`${API_URL}${scan.heatmap_url}`}
                        alt="Grad-CAM heatmap"
                        style={{
                          width: "100%",
                          maxWidth: "400px",
                          borderRadius: "10px",
                          marginTop: "10px"
                        }}
                      />

                      <p style={{ marginTop: "12px", fontSize: "13px" }}>
                        <ImageIcon
                          size={14}
                          style={{
                            display: "inline",
                            verticalAlign: "middle",
                            marginRight: "5px"
                          }}
                        />
                        Original image: {scan.filename}
                      </p>
                    </div>
                  </details>
                </div>
              </div>
            ))}

          </div>
        )}

      </div>

      <div className="info-card">
        <strong>Scan History Information</strong>
        <p>
          Successful scans are automatically stored in the local
          RetinaAI database. Results remain available when you
          restart the application.
        </p>
      </div>

    </div>
  );
}
