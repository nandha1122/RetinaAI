import { useState } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  X,
  ScanEye
} from "lucide-react";

export default function NewScan() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  };

  return (
    <div className="page-content">
      <div className="page-intro">
        <span className="eyebrow">SCREENING WORKSPACE</span>
        <h2>New Retinal Scan</h2>
        <p>
          Upload a retinal fundus image to begin AI-assisted analysis.
        </p>
      </div>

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
              accept="image/png,image/jpeg,image/jpg"
              hidden
              onChange={(e) => handleFile(e.target.files[0])}
            />

            <div className="upload-icon">
              <UploadCloud size={36} />
            </div>

            <h3>Drop your retinal image here</h3>
            <p>or click to browse files</p>

            <span className="upload-button">
              <ImageIcon size={17} />
              Choose Image
            </span>

            <small>Supported formats: JPG, JPEG, PNG</small>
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

            <button className="primary-button" disabled>
              <ScanEye size={18} />
              AI Analysis – Backend Integration Pending
            </button>
          </div>
        )}
      </div>

      <div className="info-card">
        <strong>Important information</strong>
        <p>
          Please upload a clear retinal fundus image.
          The AI prediction and Grad-CAM visualization
          will be available after backend integration.
        </p>
      </div>
    </div>
  );
}