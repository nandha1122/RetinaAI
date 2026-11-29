
import { useState } from "react";

import {
  UploadCloud,
  Image as ImageIcon,
  X,
  ScanEye,
  Loader2
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function NewScan() {

  const [file, setFile] = useState(null);

  const [preview, setPreview] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [result, setResult] = useState(null);


  // ======================================
  // SELECT IMAGE
  // ======================================

  const handleFile = (selectedFile) => {

    if (!selectedFile) return;

    if (
      !["image/jpeg", "image/png"].includes(
        selectedFile.type
      )
    ) {

      setError("Please select a JPG or PNG image.");

      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {

      setError("Image size must be below 10 MB.");

      return;
    }

    if (preview) {

      URL.revokeObjectURL(preview);

    }

    setFile(selectedFile);

    setPreview(
      URL.createObjectURL(selectedFile)
    );

    setResult(null);

    setError("");

  };


  // ======================================
  // REMOVE IMAGE
  // ======================================

  const removeImage = () => {

    if (preview) {

      URL.revokeObjectURL(preview);

    }

    setFile(null);

    setPreview(null);

    setResult(null);

    setError("");

  };


  // ======================================
  // ANALYZE IMAGE
  // ======================================

  const analyzeImage = async () => {

    if (!file) return;

    setLoading(true);

    setError("");

    setResult(null);

    try {

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        `${API_URL}/api/scan`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.detail || "Image analysis failed."
        );

      }

      setResult(data);

    } catch (err) {

      setError(
        err.message ||
        "Unable to connect to RetinaAI backend."
      );

    } finally {

      setLoading(false);

    }

  };


  // ======================================
  // MAIN UI
  // ======================================

  return (

    <div className="page-content">

      {/* PAGE INTRODUCTION */}

      <div className="page-intro">

        <span className="eyebrow">
          SCREENING WORKSPACE
        </span>

        <h2>New Retinal Scan</h2>

        <p>
          Upload a retinal fundus image to begin
          AI-assisted analysis.
        </p>

      </div>


      {/* IMAGE UPLOAD CARD */}

      <div className="content-card upload-card">

        <div className="card-heading">

          <div>

            <h3>Upload Retinal Image</h3>

            <p>Select an image from your device.</p>

          </div>

          <div className="action-icon teal">

            <ScanEye />

          </div>

        </div>


        {!preview ? (

          <label className="upload-zone">

            <input
              type="file"
              accept="image/png,image/jpeg"
              hidden
              onChange={(e) =>
                handleFile(e.target.files[0])
              }
            />

            <div className="upload-icon">

              <UploadCloud size={36} />

            </div>

            <h3>
              Drop your retinal image here
            </h3>

            <p>
              or click to browse files
            </p>

            <span className="upload-button">

              <ImageIcon size={17} />

              Choose Image

            </span>

            <small>
              Supported formats: JPG, JPEG, PNG
            </small>

          </label>

        ) : (

          <div className="preview-container">

            <div className="preview-header">

              <div>

                <strong>Selected Image</strong>

                <p>{file.name}</p>

              </div>

              <button
                className="remove-button"
                onClick={removeImage}
                disabled={loading}
                aria-label="Remove image"
              >

                <X size={18} />

              </button>

            </div>


            <img
              src={preview}
              alt="Selected retinal fundus"
              className="retinal-preview"
            />


            <div className="selected-file">

              <ImageIcon size={18} />

              {file.name}

            </div>


            <button
              className="primary-button"
              onClick={analyzeImage}
              disabled={loading}
            >

              {loading ? (

                <>
                  <Loader2
                    size={18}
                    className="spin"
                  />

                  Analysing Image...

                </>

              ) : (

                <>
                  <ScanEye size={18} />

                  Analyse Retinal Image

                </>

              )}

            </button>

          </div>

        )}

      </div>


      {/* ERROR MESSAGE */}

      {error && (

        <div
          className="info-card"
          style={{ marginTop: "20px" }}
        >

          <strong>Analysis Error</strong>

          <p>{error}</p>

        </div>

      )}


      {/* ANALYSIS RESULTS */}

      {result && (

        <div
          className="content-card"
          style={{ marginTop: "24px" }}
        >

          <div className="card-heading">

            <div>

              <h3>Analysis Results</h3>

              <p>
                AI-assisted retinal image analysis
              </p>

            </div>

            <div className="action-icon teal">

              <ScanEye />

            </div>

          </div>


          {/* PREDICTED CLASS */}

          <div style={{ marginTop: "24px" }}>

            <span className="eyebrow">
              PREDICTED CLASS
            </span>

            <h2 style={{ marginTop: "8px" }}>

              {result.prediction.predicted_class}

            </h2>

            <p>

              Model confidence:{" "}

              <strong>
                {result.prediction.confidence}%
              </strong>

            </p>

          </div>


          {/* CLASS PROBABILITIES */}

          <div style={{ marginTop: "28px" }}>

            <h3>Class Probabilities</h3>

            {Object.entries(
              result.prediction.probabilities
            ).map(([className, probability]) => (

              <div
                key={className}
                style={{ marginTop: "16px" }}
              >

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "7px"
                  }}
                >

                  <span>{className}</span>

                  <strong>
                    {probability}%
                  </strong>

                </div>


                <div
                  style={{
                    height: "9px",
                    background: "#e8eef0",
                    borderRadius: "10px",
                    overflow: "hidden"
                  }}
                >

                  <div
                    style={{
                      width: `${probability}%`,
                      height: "100%",
                      background: "#159e91",
                      borderRadius: "10px",
                      transition: "width 0.4s ease"
                    }}
                  />

                </div>

              </div>

            ))}

          </div>


          {/* PREDICTION AND EXPLANATION */}

          <div style={{ marginTop: "32px" }}>

            <h3>Prediction & Explanation</h3>

            <div
              className="info-card"
              style={{ marginTop: "16px" }}
            >

              <strong>
                Predicted grade:{" "}
                {result.prediction.predicted_class}
              </strong>


              <p style={{ marginTop: "12px" }}>

                The ensemble model predicted{" "}

                <strong>
                  {result.prediction.predicted_class}
                </strong>{" "}

                with a probability of{" "}

                <strong>
                  {result.prediction.confidence}%
                </strong>.

              </p>


              <p style={{ marginTop: "12px" }}>

                This class has the highest probability
                among the five diabetic retinopathy
                categories. The remaining percentages
                represent the model's alternative class
                probabilities.

              </p>


              <p style={{ marginTop: "12px" }}>

                The Grad-CAM visualization highlights
                image regions that influenced the
                ResNet50 model's prediction. These
                highlighted regions represent model
                attention and do not independently
                confirm specific retinal lesions.

              </p>


              <p style={{ marginTop: "12px" }}>

                Border Activation Ratio:{" "}

                <strong>
                  {
                    result.explanation
                      .border_activation_ratio_percent
                  }%
                </strong>

                {" "}of Grad-CAM activation falls outside
                the estimated central circular region.

              </p>


              <p style={{ marginTop: "12px" }}>

                The final classification is generated
                using 50:50 soft voting between
                ResNet50 and EfficientNet-B0. The
                Grad-CAM visualization explains the
                ResNet50 model's contribution.

              </p>

            </div>

          </div>


          {/* GRAD-CAM VISUALIZATION */}

          <div style={{ marginTop: "30px" }}>

            <h3>Grad-CAM Explanation</h3>

            <p style={{ margin: "10px 0 16px" }}>

              Highlighted regions show areas that
              influenced the ResNet50 model's prediction.

            </p>


            <img
              src={
                `${API_URL}${result.explanation.heatmap_url}`
              }
              alt="Grad-CAM retinal heatmap"
              style={{
                width: "100%",
                maxWidth: "550px",
                borderRadius: "12px",
                display: "block",
                marginTop: "14px"
              }}
            />


            <small>

              Method: {result.explanation.method}

              {" | "}

              Model: {result.explanation.model}

            </small>

          </div>

        </div>

      )}


      {/* IMPORTANT INFORMATION */}

      <div className="info-card">

        <strong>Important information</strong>

        <p>

          Please upload a clear retinal fundus image.
          AI predictions are intended for research
          and decision support, not as a standalone
          clinical diagnosis.

        </p>

      </div>

    </div>

  );

}
