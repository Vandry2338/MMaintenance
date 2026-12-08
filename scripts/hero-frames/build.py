#!/usr/bin/env python3
"""Build the home hero's scroll film as an ordered WebP sequence.

Usage: python3 scripts/hero-frames/build.py
Reads the film stills in public/media and the clip public/media/film/fixed.mp4 (needs ffmpeg),
writes public/hero/frames/frame-0000.webp ... , public/hero/poster.webp and
public/hero/manifest.json (frame count and where each scene starts and ends, 0 to 1).
Stills get a slow push-in; scenes cross-fade; the geyser clip plays as real footage.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MEDIA = ROOT / "public" / "media"
OUT = ROOT / "public" / "hero"
W, H = 1200, 800  # 3:2, like the stills
STILL_FRAMES, FADE_FRAMES, CLIP_FRAMES, LAST_FRAMES = 22, 8, 40, 26


def cover(img: Image.Image, zoom: float, fx: float, fy: float) -> Image.Image:
    """Crop to 3:2 around a focal point, zoomed in by `zoom`, and scale to the output size."""
    iw, ih = img.size
    base = min(iw / W, ih / H)
    cw, ch = W * base / zoom, H * base / zoom
    left = min(max(fx * iw - cw / 2, 0), iw - cw)
    top = min(max(fy * ih - ch / 2, 0), ih - ch)
    return img.resize((W, H), Image.LANCZOS, box=(left, top, left + cw, top + ch))


def ease(t: float) -> float:
    return t * t * (3 - 2 * t)


def still(name: str, n: int, z0: float, z1: float, fx=0.5, fy=0.5) -> list[Image.Image]:
    img = Image.open(MEDIA / name).convert("RGB")
    return [cover(img, z0 + (z1 - z0) * ease(i / (n - 1)), fx, fy) for i in range(n)]


def clip(path: Path, n: int) -> list[Image.Image]:
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(path), "-vf", f"fps={n}/4.2", f"{tmp}/c-%04d.png"],
            check=True,
        )
        files = sorted(Path(tmp).glob("c-*.png"))[:n]
        return [cover(Image.open(f).convert("RGB"), 1.0, 0.45, 0.5) for f in files]


def fade(a: Image.Image, b: Image.Image, n: int) -> list[Image.Image]:
    return [Image.blend(a, b, ease((i + 1) / (n + 1))) for i in range(n)]


def main() -> None:
    scenes = [
        ("hook", still("film-1-hook.jpg", STILL_FRAMES, 1.0, 1.1, 0.5, 0.55)),
        ("message", still("film-2-message.jpg", STILL_FRAMES, 1.0, 1.1, 0.5, 0.45)),
        ("cleared", still("step-2-arrive.jpg", STILL_FRAMES, 1.0, 1.08, 0.45, 0.5)),
        ("fixed", clip(MEDIA / "film" / "fixed.mp4", CLIP_FRAMES)),
        ("done", still("film-5-done.jpg", LAST_FRAMES, 1.12, 1.0, 0.5, 0.45)),
    ]
    frames: list[Image.Image] = []
    spans: dict[str, list[int]] = {}
    for i, (key, shots) in enumerate(scenes):
        if i:
            frames += fade(frames[-1], shots[0], FADE_FRAMES)
        start = len(frames)
        frames += shots
        spans[key] = [start, len(frames) - 1]
    if (OUT / "frames").exists():
        shutil.rmtree(OUT / "frames")
    (OUT / "frames").mkdir(parents=True)
    for i, f in enumerate(frames):
        f.save(OUT / "frames" / f"frame-{i:04d}.webp", "WEBP", quality=68, method=5)
    frames[0].save(OUT / "poster.webp", "WEBP", quality=80, method=5)
    last = len(frames) - 1
    manifest = {
        "count": len(frames),
        "scenes": {k: [round(a / last, 4), round(b / last, 4)] for k, (a, b) in spans.items()},
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    size = sum(p.stat().st_size for p in (OUT / "frames").iterdir())
    print(json.dumps(manifest), f"{size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
