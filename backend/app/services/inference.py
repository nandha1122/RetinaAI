
from app.services.preprocessing import preprocess_image
from app.services.predictor import predict_tensor


def analyze_image(image_path):
    # Preprocess the retinal image
    image_tensor = preprocess_image(image_path)

    # Run the ResNet50 + EfficientNet ensemble
    result = predict_tensor(image_tensor)

    return result
