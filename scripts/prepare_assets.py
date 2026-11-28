#!/usr/bin/env python3
"""Extract minimap, curated comparison/info photos, and real PBR textures from Sân/ using ffmpeg & cwebp (0 AI tokens)."""

from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent.parent
SAN = ROOT / "Sân"
if not SAN.exists():
    # Fallback NFD normalization on macOS
    SAN = ROOT / "Sa\u0302n"

ASSETS = ROOT / "assets"
PHOTOS = ASSETS / "photos"
TEXTURES = ASSETS / "textures"
PANOS = ASSETS / "panos"
THUMBS = PANOS / "thumbs"

for d in (ASSETS, PHOTOS, TEXTURES, PANOS, THUMBS):
    d.mkdir(parents=True, exist_ok=True)


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def to_webp(src: Path, dst: Path, max_dim: int = 1280, quality: int = 82) -> None:
    # Use sips/ffmpeg to resize preserving aspect ratio into temp png, then cwebp
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        run([
            "ffmpeg", "-y", "-i", str(src),
            "-vf", f"scale='min({max_dim},iw)':'min({max_dim},ih)':force_original_aspect_ratio=decrease",
            str(tmp_path),
        ])
        run(["cwebp", "-quiet", "-q", str(quality), str(tmp_path), "-o", str(dst)])
    finally:
        tmp_path.unlink(missing_ok=True)


def crop_texture(src: Path, dst: Path, crop_expr: str, size: int = 512, quality: int = 82) -> None:
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        run([
            "ffmpeg", "-y", "-i", str(src),
            "-vf", f"crop={crop_expr},scale={size}:{size}:flags=lanczos",
            str(tmp_path),
        ])
        run(["cwebp", "-quiet", "-q", str(quality), str(tmp_path), "-o", str(dst)])
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> int:
    # 1. Minimap from orthographic aerial masterplan
    to_webp(SAN / "unnamed (6).jpg", ASSETS / "minimap.webp", max_dim=1024, quality=85)

    # 2. Curated real photos & architectural renders
    photo_map = {
        "real-entrance-night.webp": "1793889509752_571862908265850771_g8349647950791910307_50d6b020e20e09af07abb5c7c5ce297c.jpg",
        "real-court1-night.webp": "1793889509852_571862908265850771_g8349647950791910307_6c10d426609bdeb55f1f1457c5e33c39.jpg",
        "real-hall-wide.webp": "1793889509906_571862908265850771_g8349647950791910307_df88538c0af0da6833a6cac137840902.jpg",
        "real-courts1to5.webp": "1793889509940_571862908265850771_g8349647950791910307_9979ff9dcd880cdd2d7b77df0ea09089.jpg",
        "real-courts6to7.webp": "1793889509931_571862908265850771_g8349647950791910307_9f55565c8fcffde941cf585699f609fd.jpg",
        "real-courts8to9.webp": "1793889509975_571862908265850771_g8349647950791910307_d4a745f284286189a8212f2e04eaa7ea.jpg",
        "real-courts-day.webp": "unnamed (5).jpg",
        "real-restroom-ext.webp": "1793889510010_571862908265850771_g8349647950791910307_42a9822914f6d62eb7fbe6f035980723.jpg",
        "real-lavabo.webp": "1793889509992_571862908265850771_g8349647950791910307_2987334c3a3ca739d7306cbefd89d41f.jpg",
        "render-cafe.webp": "unnamed (1).jpg",
        "render-vip.webp": "unnamed (3).jpg",
        "render-restaurant.webp": "unnamed (16).jpg",
        "render-aerial-cafe.webp": "unnamed (12).jpg",
        "render-aerial-vip.webp": "unnamed (4).jpg",
    }
    for out_name, src_name in photo_map.items():
        to_webp(SAN / src_name, PHOTOS / out_name, max_dim=1280, quality=82)

    # 3. Real PBR surface textures cropped from actual site photos
    crop_texture(
        SAN / "1793889510010_571862908265850771_g8349647950791910307_42a9822914f6d62eb7fbe6f035980723.jpg",
        TEXTURES / "marble-green.webp",
        "520:520:1050:480",
    )
    crop_texture(
        SAN / "1793889509992_571862908265850771_g8349647950791910307_2987334c3a3ca739d7306cbefd89d41f.jpg",
        TEXTURES / "taupe-tile.webp",
        "480:480:720:420",
    )
    crop_texture(
        SAN / "1793889509975_571862908265850771_g8349647950791910307_d4a745f284286189a8212f2e04eaa7ea.jpg",
        TEXTURES / "foliage-real.webp",
        "460:460:1360:1280",
    )
    crop_texture(
        SAN / "unnamed (12).jpg",
        TEXTURES / "sidewalk-pink.webp",
        "420:420:320:1900",
    )
    crop_texture(
        SAN / "1793889509852_571862908265850771_g8349647950791910307_6c10d426609bdeb55f1f1457c5e33c39.jpg",
        TEXTURES / "corrugated-dark.webp",
        "460:460:80:1150",
    )

    print("Extracted minimap, 14 photos, and 5 real textures successfully.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
