
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from PIL import Image
from io import BytesIO
from datetime import datetime
import sqlite3
import uuid
import json

from app.services.preprocessing import preprocess_image
from app.services.predictor import predict_tensor, generate_gradcam


app = FastAPI(
    title="RetinaAI API",
    description="AI-powered retinal disease detection system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[""https://8ceaba3f.retinaai.pages.dev",
    "http://localhost:5173""],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"
RESULT_DIR = BASE_DIR / "results"
DATABASE_PATH = BASE_DIR / "retinaai.db"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
RESULT_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/results", StaticFiles(directory=str(RESULT_DIR)), name="results")
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


# ==========================================
# DATABASE
# ==========================================

def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                predicted_class TEXT NOT NULL,
                confidence REAL NOT NULL,
                probabilities TEXT NOT NULL,
                heatmap_filename TEXT NOT NULL,
                border_activation_ratio REAL NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        connection.commit()


initialize_database()


def scan_to_dict(row):
    return {
        "id": row["id"],
        "filename": row["filename"],
        "image_url": f"/uploads/{row['filename']}",
        "predicted_class": row["predicted_class"],
        "confidence": row["confidence"],
        "probabilities": json.loads(row["probabilities"]),
        "heatmap_url": f"/results/{row['heatmap_filename']}",
        "border_activation_ratio_percent": row["border_activation_ratio"],
        "created_at": row["created_at"]
    }


# ==========================================
# HOME AND HEALTH
# ==========================================

@app.get("/")
def home():
    return {"message": "RetinaAI Backend is running successfully!"}


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "project": "RetinaAI",
        "models": ["ResNet50", "EfficientNet-B0"],
        "ensemble": "50:50 Soft Voting",
        "gradcam": "available",
        "history": "SQLite enabled"
    }


# ==========================================
# ANALYZE AND SAVE SCAN
# ==========================================

@app.post("/api/scan")
async def upload_retinal_image(file: UploadFile = File(...)):

    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are supported"
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty"
        )

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must be below 10 MB"
        )

    try:
        image = Image.open(BytesIO(image_bytes))
        image.verify()

        image = Image.open(BytesIO(image_bytes))
        width, height = image.size

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    extension = ".png" if file.content_type == "image/png" else ".jpg"
    filename = f"{uuid.uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename

    file_path.write_bytes(image_bytes)

    heatmap_path = None

    try:
        image_tensor = preprocess_image(file_path)
        prediction = predict_tensor(image_tensor)

        heatmap_filename = f"{Path(filename).stem}_gradcam.png"
        heatmap_path = RESULT_DIR / heatmap_filename

        cam_result = generate_gradcam(
            image_tensor,
            prediction["predicted_index"],
            heatmap_path
        )

        heatmap_filename = cam_result["filename"]
        bar = cam_result["border_activation_ratio_percent"]

        created_at = datetime.now().astimezone().isoformat(
            timespec="seconds"
        )

        # Save successful scan to SQLite
        with get_connection() as connection:
            cursor = connection.execute("""
                INSERT INTO scans (
                    filename,
                    predicted_class,
                    confidence,
                    probabilities,
                    heatmap_filename,
                    border_activation_ratio,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                filename,
                prediction["predicted_class"],
                prediction["confidence"],
                json.dumps(prediction["probabilities"]),
                heatmap_filename,
                bar,
                created_at
            ))

            scan_id = cursor.lastrowid
            connection.commit()

    except Exception as e:
        # Remove incomplete files if analysis or saving fails
        file_path.unlink(missing_ok=True)
        if heatmap_path:
            heatmap_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Image analysis or history saving failed: {str(e)}"
        )

    return {
        "status": "success",
        "message": "Retinal image analyzed and saved successfully",
        "scan_id": scan_id,
        "filename": filename,
        "width": width,
        "height": height,
        "prediction": prediction,
        "explanation": {
            "method": "Grad-CAM",
            "model": "ResNet50",
            "ensemble": "ResNet50 + EfficientNet-B0",
            "heatmap_url": f"/results/{heatmap_filename}",
            "border_activation_ratio_percent": bar,
            "description": (
                "Highlighted regions show areas that influenced "
                "the ResNet50 model's prediction. They do not "
                "confirm specific retinal lesions."
            )
        },
        "created_at": created_at
    }


# ==========================================
# GET ALL SCAN HISTORY
# ==========================================

@app.get("/api/history")
def get_scan_history():

    with get_connection() as connection:
        rows = connection.execute("""
            SELECT * FROM scans
            ORDER BY id DESC
        """).fetchall()

    return {
        "status": "success",
        "total_scans": len(rows),
        "scans": [scan_to_dict(row) for row in rows]
    }


# ==========================================
# GET ONE SCAN
# ==========================================

@app.get("/api/history/{scan_id}")
def get_scan_details(scan_id: int):

    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM scans WHERE id = ?",
            (scan_id,)
        ).fetchone()

    if row is None:
        raise HTTPException(
            status_code=404,
            detail="Scan record not found"
        )

    return {
        "status": "success",
        "scan": scan_to_dict(row)
    }
