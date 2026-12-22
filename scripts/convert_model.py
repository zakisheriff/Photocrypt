"""Shrink the TAESD encoder to half precision for the browser.

Usage:
    pip install safetensors torch
    python scripts/convert_model.py taesd_encoder.safetensors

Get taesd_encoder.safetensors from https://huggingface.co/madebyollin/taesd
"""

import sys
from pathlib import Path

from safetensors.torch import load_file, save_file

OUTPUT = Path(__file__).parent.parent / "public" / "models" / "taesd-encoder.safetensors"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    # The browser engine expects kernels as [height, width, in, out].
    weights = {}
    for name, tensor in load_file(sys.argv[1]).items():
        if tensor.ndim == 4:
            tensor = tensor.permute(2, 3, 1, 0).contiguous()
        weights[name] = tensor.half()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    save_file(weights, OUTPUT)
    print(f"Saved {OUTPUT} ({OUTPUT.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
