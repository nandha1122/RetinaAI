
import torch
from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent.parent / "models"

model_files = [
    "best_resnet50.pth",
    "efficientnet_best.pth"
]

for filename in model_files:
    path = MODEL_DIR / filename

    print("\n" + "=" * 50)
    print("MODEL:", filename)

    try:
        checkpoint = torch.load(
            path,
            map_location="cpu",
            weights_only=True
        )

        print("Checkpoint type:", type(checkpoint).__name__)

        if isinstance(checkpoint, dict):
            print("Checkpoint keys:", list(checkpoint.keys()))

            state_dict = checkpoint.get(
                "state_dict",
                checkpoint.get("model_state_dict", checkpoint)
            )

            if isinstance(state_dict, dict):
                print("\nFirst 15 parameter names and shapes:")

                for i, (key, value) in enumerate(state_dict.items()):
                    if i >= 15:
                        break

                    if isinstance(value, torch.Tensor):
                        print(key, tuple(value.shape))

        else:
            print("Checkpoint is not a dictionary.")

    except Exception as e:
        print("Inspection error:", str(e))
