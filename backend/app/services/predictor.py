
import torch
import torch.nn as nn
import cv2
import numpy as np

from pathlib import Path
from torchvision import models
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget


# ==========================================
# PROJECT CONFIGURATION
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[3]

RESNET_PATH = PROJECT_ROOT / "models" / "best_resnet50.pth"
EFFICIENTNET_PATH = PROJECT_ROOT / "models" / "efficientnet_best.pth"

DEVICE = torch.device("cpu")

CLASS_NAMES = [
    "No DR",
    "Mild DR",
    "Moderate DR",
    "Severe DR",
    "Proliferative DR"
]


# ==========================================
# LOAD TRAINED MODEL WEIGHTS
# ==========================================

def load_weights(model, path):

    weights = torch.load(
        path,
        map_location=DEVICE,
        weights_only=True
    )

    weights = {
        key.removeprefix("module."): value
        for key, value in weights.items()
    }

    model.load_state_dict(weights, strict=True)

    return model


# ==========================================
# LOAD RESNET50
# ==========================================

resnet_model = models.resnet50(weights=None)

resnet_model.fc = nn.Linear(
    resnet_model.fc.in_features,
    5
)

resnet_model = load_weights(
    resnet_model,
    RESNET_PATH
)

resnet_model.to(DEVICE).eval()


# ==========================================
# LOAD EFFICIENTNET-B0
# ==========================================

efficientnet_model = models.efficientnet_b0(
    weights=None
)

efficientnet_model.classifier[1] = nn.Linear(
    efficientnet_model.classifier[1].in_features,
    5
)

efficientnet_model = load_weights(
    efficientnet_model,
    EFFICIENTNET_PATH
)

efficientnet_model.to(DEVICE).eval()


# ==========================================
# ENSEMBLE PREDICTION
# ==========================================

def predict_tensor(image_tensor):

    image_tensor = image_tensor.to(DEVICE)

    with torch.no_grad():

        resnet_output = resnet_model(image_tensor)

        efficientnet_output = efficientnet_model(
            image_tensor
        )

        resnet_prob = torch.softmax(
            resnet_output,
            dim=1
        )

        efficientnet_prob = torch.softmax(
            efficientnet_output,
            dim=1
        )

        # 50:50 soft voting
        final_prob = (
            0.5 * resnet_prob +
            0.5 * efficientnet_prob
        )

        confidence, predicted_index = torch.max(
            final_prob,
            dim=1
        )

    probabilities = {
        CLASS_NAMES[i]: round(
            final_prob[0][i].item() * 100,
            2
        )
        for i in range(5)
    }

    return {
        "predicted_class": CLASS_NAMES[
            predicted_index.item()
        ],
        "predicted_index": predicted_index.item(),
        "confidence": round(
            confidence.item() * 100,
            2
        ),
        "probabilities": probabilities
    }


# ==========================================
# BORDER ACTIVATION RATIO
# ==========================================

def border_activation_ratio(
    heatmap,
    mask_radius_frac=0.98
):

    h, w = heatmap.shape

    cy, cx = h / 2, w / 2

    radius = (
        mask_radius_frac *
        min(h, w) / 2
    )

    Y, X = np.ogrid[:h, :w]

    dist = np.sqrt(
        (X - cx) ** 2 +
        (Y - cy) ** 2
    )

    inside_mask = dist <= radius

    total = heatmap.sum()

    outside = heatmap[~inside_mask].sum()

    return (
        float(outside / total)
        if total > 0
        else 0.0
    )


# ==========================================
# GENERATE GRAD-CAM EXPLANATION
# ==========================================

def generate_gradcam(
    image_tensor,
    target_class,
    output_path
):

    image_tensor = image_tensor.to(DEVICE)

    cam = GradCAM(
        model=resnet_model,
        target_layers=[
            resnet_model.layer4[-1]
        ]
    )

    grayscale_cam = cam(
        input_tensor=image_tensor,
        targets=[
            ClassifierOutputTarget(target_class)
        ]
    )[0]

    # Denormalize image
    mean = torch.tensor(
        [0.485, 0.456, 0.406]
    ).view(1, 3, 1, 1).to(DEVICE)

    std = torch.tensor(
        [0.229, 0.224, 0.225]
    ).view(1, 3, 1, 1).to(DEVICE)

    original = image_tensor * std + mean

    original = (
        original.squeeze(0)
        .detach()
        .cpu()
        .numpy()
    )

    original = np.transpose(
        original,
        (1, 2, 0)
    )

    original = np.clip(
        original,
        0,
        1
    )

    # Generate heatmap
    heatmap = cv2.applyColorMap(
        np.uint8(255 * grayscale_cam),
        cv2.COLORMAP_JET
    )

    heatmap = cv2.cvtColor(
        heatmap,
        cv2.COLOR_BGR2RGB
    ).astype(np.float32) / 255.0

    # Overlay heatmap on image
    visualization = (
        0.5 * original +
        0.5 * heatmap
    )

    visualization = np.uint8(
        np.clip(visualization, 0, 1) * 255
    )

    # Save Grad-CAM image
    output_path = Path(output_path)

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    cv2.imwrite(
        str(output_path),
        cv2.cvtColor(
            visualization,
            cv2.COLOR_RGB2BGR
        )
    )

    # Calculate Border Activation Ratio
    bar = border_activation_ratio(
        grayscale_cam
    )

    return {
        "filename": output_path.name,
        "border_activation_ratio_percent": round(
            bar * 100,
            2
        )
    }
