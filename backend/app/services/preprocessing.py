
import cv2
import numpy as np
import torch
from pathlib import Path


def crop_black_border(image, threshold=10):
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
    mask = gray > threshold

    if mask.any():
        coords = np.argwhere(mask)
        y0, x0 = coords.min(axis=0)
        y1, x1 = coords.max(axis=0) + 1
        image = image[y0:y1, x0:x1]

    return image


def preprocess_image(image_path, image_size=384):
    image_path = str(image_path)

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Unable to read the uploaded retinal image.")

    image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Remove black borders
    image = crop_black_border(image)

    # Resize to training dimensions
    image = cv2.resize(image, (image_size, image_size))

    # Apply CLAHE in LAB color space
    lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
    l, a, b = cv2.split(lab)

    clahe = cv2.createCLAHE(
        clipLimit=1.5,
        tileGridSize=(8, 8)
    )

    l = clahe.apply(l)

    lab = cv2.merge((l, a, b))
    image = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)

    # Convert image to normalized PyTorch tensor
    image = image.astype(np.float32) / 255.0

    image = torch.from_numpy(image).permute(2, 0, 1)

    mean = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
    std = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)

    image = (image - mean) / std

    return image.unsqueeze(0)
