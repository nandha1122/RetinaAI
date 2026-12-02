# RetinaAI 🩺
### AI-Powered Retinal Disease Detection System

RetinaAI is a deep learning-based web application designed to analyze retinal fundus images and assist in detecting retinal diseases using artificial intelligence.

The system combines two deep learning architectures, ResNet50 and EfficientNet-B0, through a 50:50 soft-voting ensemble approach. It also integrates Grad-CAM visualization to provide visual explanations of model predictions.

## 🚀 Features

- **AI-Based Retinal Disease Detection:** Analyzes retinal fundus images using deep learning.
- **Dual Model Architecture:** Uses ResNet50 and EfficientNet-B0.
- **Ensemble Learning:** Combines model predictions using 50:50 soft voting.
- **Explainable AI:** Uses Grad-CAM to highlight image regions influencing predictions.
- **Image Upload:** Allows users to upload retinal fundus images for analysis.
- **Scan History:** Stores previous scan records using SQLite.
- **Interactive Dashboard:** Provides a user-friendly interface for accessing the application's features.
- **REST API:** Uses FastAPI for communication between the frontend and backend.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Backend | Python, FastAPI |
| Deep Learning | PyTorch |
| AI Models | ResNet50, EfficientNet-B0 |
| Explainable AI | Grad-CAM |
| Database | SQLite |
| Version Control | Git, GitHub |
| Frontend Hosting | Cloudflare Pages |
| Development Environment | VS Code, Ubuntu (WSL) |

## 🧠 AI Model Architecture

RetinaAI uses two deep learning models:

**1. ResNet50**
- A 50-layer residual convolutional neural network.
- Extracts important features from retinal fundus images.
- Used for classification and Grad-CAM visualization.

**2. EfficientNet-B0**
- A computationally efficient convolutional neural network.
- Provides an additional prediction to complement ResNet50.

**3. Ensemble Learning – 50:50 Soft Voting**

The final prediction is calculated by combining the probability outputs of both models:

Final Probability = (0.5 × ResNet50 Probability) + (0.5 × EfficientNet-B0 Probability)

The class with the highest combined probability is selected as the final prediction.

## 🔍 Explainable AI – Grad-CAM

Grad-CAM (Gradient-weighted Class Activation Mapping) is used to generate heatmaps that highlight image regions contributing to the ResNet50 prediction.

This helps users visualize which regions of the retinal image influenced the model's classification.

## 🏗️ Project Structure

```text
RetinaAI/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── services/
│   │       ├── inference.py
│   │       ├── predictor.py
│   │       └── preprocessing.py
│   │
│   ├── uploads/
│   ├── results/
│   ├── inspect_models.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── models/
│   ├── best_resnet50.pth
│   └── efficientnet_best.pth
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/nandha1122/RetinaAI.git
cd RetinaAI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a Python virtual environment:

```bash
python -m venv venv
```

On Windows:

```bash
venv\Scripts\activate
```

On Ubuntu/Linux:

```bash
source venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development server will typically be available at:

```text
http://localhost:5173
```

## 🌐 Deployment

The frontend is deployed using Cloudflare Pages.

**Live Frontend:** https://8ceaba3f.retinaai.pages.dev

The FastAPI backend is being prepared for separate hosting and integration with the deployed frontend.

## 🔮 Future Enhancements

- Deploy the FastAPI backend to a reliable cloud hosting platform.
- Integrate frontend and backend for complete online functionality.
- Improve model performance using larger and more diverse retinal datasets.
- Add additional retinal disease classification capabilities.
- Enhance prediction reporting and visualization.
- Improve scalability and application security.

## ⚠️ Disclaimer

RetinaAI is an AI-assisted research and screening project. Its predictions are not a substitute for professional medical diagnosis. Users should consult qualified ophthalmologists for medical evaluation and treatment decisions.

## 👨‍💻 Author

**Nandha Reddy**

GitHub: https://github.com/nandha1122

---

⭐ If you find this project interesting, consider giving the repository a star!
