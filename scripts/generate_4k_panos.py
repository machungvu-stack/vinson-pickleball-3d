#!/usr/bin/env python3
"""
True 4K (4096x2048) VR Panorama Pipeline via ChatGPT Codex Plus `image_gen.imagegen`
+ 4-Tile Super-Resolution & Seamless 360° Overlap Feather Blending.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parent.parent
SAN = ROOT / "Sân"
if not SAN.exists():
    SAN = ROOT / "Sa\u0302n"

WORK_DIR = ROOT / "assets" / "panos_4k"
PANOS_DIR = ROOT / "assets" / "panos"
THUMBS_DIR = PANOS_DIR / "thumbs"
CODEX_BIN = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex"
CODEX_GEN_DIR = Path.home() / ".codex" / "generated_images"

WORK_DIR.mkdir(parents=True, exist_ok=True)
PANOS_DIR.mkdir(parents=True, exist_ok=True)
THUMBS_DIR.mkdir(parents=True, exist_ok=True)

STATIONS = {
    "pano-courts-night": {
        "refs": [
            "1793889509940_571862908265850771_g8349647950791910307_9979ff9dcd880cdd2d7b77df0ea09089.jpg",
            "1793889509852_571862908265850771_g8349647950791910307_6c10d426609bdeb55f1f1457c5e33c39.jpg",
            "1793889509906_571862908265850771_g8349647950791910307_df88538c0af0da6833a6cac137840902.jpg",
            "unnamed (12).jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "from eye-level (1.65m) standing between Court 1 and Court 2 inside Vinson Sports Club Main Pickleball Hall at night, "
            "combining the real Dong Nai night operation photos and the architectural layout design. "
            "Include: royal-blue acrylic court surface and surround, warm medium-grey NVZ/kitchen zones, crisp white court lines, "
            "white VINSON baseline floor stencils, black portable nets with white top band, 1.1m black welded-wire mesh divider fences, "
            "tall 4-chord galvanized steel lattice columns with yellow square court signs (1, 2, 3, 4, 5), dark-grey corrugated metal perimeter wall "
            "with large dark-teal 'VINSON — SPORTS CLUB —' paddle-mountain banner, lush green faux foliage hedge wall, row of blue plastic stadium seats "
            "behind white 'VINSON' barriers, retracted grey pleated awnings along overhead steel trusses open to dark night sky, blazing rectangular LED floodlights, "
            "and casual pickleball players. Seamless horizontal 360 wrap, no borders, no UI, ultra-sharp architectural photography."
        ),
        "tile_hint": (
            "royal-blue pickleball court acrylic texture, crisp white lines and VINSON floor stencil, sharp black welded-wire mesh fence, "
            "galvanized steel truss lattice, crisp 'VINSON — SPORTS CLUB —' teal banner and yellow court numbers, lush green foliage hedge, blazing LED floodlights"
        ),
    },
    "pano-entrance": {
        "refs": [
            "unnamed (1).jpg",
            "unnamed (11).jpg",
            "1793889509752_571862908265850771_g8349647950791910307_50d6b020e20e09af07abb5c7c5ce297c.jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing on the reddish-pink patterned square-tiled sidewalk right in front of the Main Street Corner Arch "
            "of Vinson Sports Club at blue-hour dusk, blending the architectural design arches with the real Dong Nai street entrance photo. "
            "Include: sculptural intersecting cream/off-white concrete arches with circular porthole cutouts, 3D cyan/teal paddle-mountain logo and "
            "'VINSON — SPORTS CLUB —' sign above the arch, low red-brick planter with trimmed green shrubs, hanging bamboo blinds, open-air cafe inside "
            "with white decorative breeze-block screen, wooden tables & curved-back chairs, warm glowing woven rattan pendant lamps under dark bamboo pergola, "
            "two 'VINSON' feather flags, royal palms in white square planters, concrete utility pole marked '27' with streetlight, parked silver cars, "
            "and 2-lane asphalt street wrapping smoothly around behind the camera. Seamless 360 wrap, no UI, photorealistic photography."
        ),
        "tile_hint": (
            "crisp cream concrete arch plaster, sharp cyan/teal 'VINSON — SPORTS CLUB —' 3D signage, red-brick planter texture, "
            "reddish-pink patterned square sidewalk tiles, rattan pendant warm glow, royal palm fronds, and clean utility pole 27 details"
        ),
    },
    "pano-vip-arena": {
        "refs": [
            "unnamed (3).jpg",
            "unnamed (9).jpg",
            "unnamed (4).jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing at the center sideline inside the VIP Show Court Arena (Courts 9 & 10) of Vinson Sports Club in bright daylight. "
            "Include: sky/periwinkle-blue service boxes, crisp white/ice-grey NVZ/kitchen and outer surround, sharp white lines, black mesh net with white top band, "
            "solid 1.7m royal-blue perimeter walls and upper royal-blue fascia beam printed with white 'VINSON — SPORTS CLUB —' paddle-mountain logos, "
            "stepped orange-brown bleacher risers with black stadium bucket seats at both ends, grey steel box-truss grid overhead with partially extended "
            "light-grey ribbed retractable awnings, low blue divider wall toward VIP Court 10 on one side, and chain-link mesh overlooking the 2-story white/grey "
            "Clubhouse with dark ribbon windows and regular courts on the opposite side. Seamless 360 wrap, no UI, photorealistic ArchViz photography."
        ),
        "tile_hint": (
            "clean sky-blue and ice-white court surface, sharp white 'VINSON — SPORTS CLUB —' logos on royal-blue fascia and walls, "
            "glossy black stadium seats on orange-brown risers, grey steel truss details, and 2-story Clubhouse glass reflection"
        ),
    },
    "pano-restaurant": {
        "refs": [
            "unnamed (16).jpg",
            "unnamed (13).jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing in the Garden Pergola Courtyard beside the large branching shade tree of Vinson Office Restaurant at golden-hour sunset. "
            "Include: bamboo/wood-slatted pergola overhead with dark steel beams and metal railings, curved white tropical planters with lush broadleaf foliage, "
            "outdoor wood dining sets, floor-to-ceiling clear glass curtain wall with thin black mullions glowing warmly inside (showing yellow accent wall, "
            "wooden dining tables, and 'VINSON OFFICE RESTAURANT' sign), wide matte-black fascia lined with warm round Edison globe string lights, "
            "orange-red terracotta pitched tile roof rising behind the patio, and reddish-pink patterned sidewalk with royal palms and silver cars along the street. "
            "Seamless 360 wrap, no UI, ultra-crisp golden hour architectural photography."
        ),
        "tile_hint": (
            "terracotta roof tiles, warm glowing Edison globe string lights on black fascia, clear glass reflections showing 'VINSON OFFICE RESTAURANT' interior, "
            "lush tropical leaves, bamboo pergola slats, and pink patterned sidewalk"
        ),
    },
    "pano-middle-courts": {
        "refs": [
            "1793889509931_571862908265850771_g8349647950791910307_9f55565c8fcffde941cf585699f609fd.jpg",
            "1793889509958_571862908265850771_g8349647950791910307_8f008fafb8b707a1b0a2cc4bbffeec6b.jpg",
            "1793889509975_571862908265850771_g8349647950791910307_d4a745f284286189a8212f2e04eaa7ea.jpg",
            "unnamed (4).jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing between Court 6 and Court 7 in Vinson Sports Club's Courts 6–9 Wing at night. "
            "Include: extended light-grey pleated retractable canopy overhead with scalloped valance edges along black steel trusses and glowing rectangular LED "
            "floodlights on cantilevered arms, royal-blue acrylic courts with warm-grey kitchens and white lines + 'VINSON' baseline stencils, "
            "1.1m black welded-wire mesh dividers, white upper back-wall fascia reading 'VINSON — SPORTS CLUB —' with square number signs '6', '7', '8', '9', "
            "tall tan-wood cubby/locker banks behind Courts 6 & 7, white horizontal-clapboard kiosk booth with closed grey shutter beside faux green foliage wall, "
            "and opposite side opening toward the central walkway seating tables and Courts 1–5. Seamless 360 wrap, no UI, photorealistic night photography."
        ),
        "tile_hint": (
            "crisp pleated grey retractable canopy folds, sharp 'VINSON — SPORTS CLUB —' white fascia with 6/7/8/9 signs, "
            "warm tan wooden locker cubbies, white clapboard kiosk siding, royal-blue courts, and fine welded-wire mesh"
        ),
    },
    "pano-courts-day": {
        "refs": [
            "unnamed (5).jpg",
            "unnamed (12).jpg",
            "1793889509940_571862908265850771_g8349647950791910307_9979ff9dcd880cdd2d7b77df0ea09089.jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "from the exact same eye-level (1.65m) spot between Court 1 and Court 2 in Vinson Sports Club Main Hall in bright sunny daylight, "
            "matching the daytime built court photo and design trusses. Include: vibrant sky/royal-blue pickleball courts with warm-grey NVZ/kitchen and crisp "
            "white lines + 'VINSON' baseline stencils, 1.1m black welded-wire mesh fences, black steel lattice columns & overhead trusses supporting dark navy-blue "
            "scalloped retractable pleated awnings casting crisp geometric daylight shadows on the blue courts, dark charcoal corrugated walls with large dark-teal "
            "'VINSON — SPORTS CLUB —' banner and yellow court signs (1–5), green faux foliage wall + blue stadium seats, and green trees in bright blue sky. "
            "Seamless 360 wrap, no UI, ultra-sharp daylight photography."
        ),
        "tile_hint": (
            "crisp daylight sun shadows across royal-blue acrylic court, dark navy scalloped pleated canopy texture, "
            "sharp 'VINSON — SPORTS CLUB —' banner and yellow 1-5 plaques, blue stadium seats, and green trees above trusses"
        ),
    },
    "pano-reception": {
        "refs": [
            "unnamed (11).jpg",
            "unnamed (1).jpg",
            "unnamed (12).jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing inside the Central Reception, Bar & Curved-Arch Café Lounge of Vinson Sports Club in bright daylight. "
            "Include: dark-stone and warm-wood slatted reception/bar counter, backlit wooden display shelves with pickleball paddles, round wooden cafe tables "
            "and curved-back wooden chairs, hanging woven rattan pendant lamps under a dark steel & bamboo-slat pergola roof, white decorative breeze-block screen, "
            "intersecting cream-white concrete arches with circular porthole cutouts opening onto the royal-palm sidewalk street on one side, "
            "and open view toward the blue pickleball courts and steel roof trusses on the opposite side. Seamless 360 wrap, no UI, photorealistic ArchViz."
        ),
        "tile_hint": (
            "warm wood counter slats, black marble bar top, backlit paddle display shelves, woven rattan pendant lamps, "
            "white breeze-block screen geometry, and bright cream concrete arches opening to royal palms and blue courts"
        ),
    },
    "pano-restroom": {
        "refs": [
            "1793889509992_571862908265850771_g8349647950791910307_2987334c3a3ca739d7306cbefd89d41f.jpg",
            "1793889510010_571862908265850771_g8349647950791910307_42a9822914f6d62eb7fbe6f035980723.jpg",
        ],
        "master_prompt": (
            "Generate a wide 2:1 landscape equirectangular 360-degree spherical VR panorama photograph "
            "at eye-level (1.65m) standing right in front of the Washbasin Alcove & Marble Restroom/Shower Walkway of Vinson Sports Club at night. "
            "Include: open-front matte-taupe porcelain stone-tiled washbasin alcove recessed into the dark green-grey veined marble tile facade, "
            "dark blue-grey shaker-door vanity cabinet with black veined marble countertop, two grey-white marble vessel bowl sinks with brushed-brass faucets, "
            "two asymmetrical pebble-shaped touch-LED backlit mirrors reflecting the opposite faux greenery wall under a warm ceiling downlight, "
            "flanked by dark aluminum-framed shower cubicle doors (frosted glass top, louvered bottom) under an overhanging white vertical-corrugated awning fascia, "
            "and lush green faux foliage wall + glimpses of lit night pickleball courts behind the camera. Seamless 360 wrap, no UI, crisp real photography."
        ),
        "tile_hint": (
            "veined green-grey marble wall tiles, matte taupe stone tiles, pebble-shaped backlit LED mirrors, brushed brass faucets, "
            "marble vessel bowl sinks, louvered aluminum doors, and white corrugated awning fascia"
        ),
    },
}


def run_cmd(cmd: list[str], capture: bool = False) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, text=True, capture_output=capture)


def snapshot_generated() -> dict[Path, float]:
    res: dict[Path, float] = {}
    if not CODEX_GEN_DIR.exists():
        return res
    for p in CODEX_GEN_DIR.rglob("*"):
        if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
            res[p] = p.stat().st_mtime
    return res


def run_codex_imagegen(prompt: str, ref_paths: list[Path], out_png: Path) -> Path:
    if out_png.exists() and out_png.stat().st_size > 10_000:
        return out_png

    before = snapshot_generated()
    refs_str = ", ".join(str(p) for p in ref_paths)
    full_prompt = (
        f"Use the `image_gen.imagegen` tool with `referenced_image_paths` set to: {refs_str}\n\n"
        f"Image prompt:\n{prompt}\n\n"
        f"After generating the image, reply ONLY with the exact saved image file path."
    )

    last_err = None
    for attempt in range(1, 4):
        proc = subprocess.run(
            [
                CODEX_BIN,
                "exec",
                "-c",
                'model_reasoning_effort="low"',
                "--sandbox",
                "read-only",
                "--skip-git-repo-check",
                full_prompt,
            ],
            cwd=str(ROOT),
            text=True,
            capture_output=True,
        )
        combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
        if proc.returncode == 0:
            # 1. Check thread directory directly if session id printed
            m_sid = re.search(r"session id:\s*([0-9a-f-]+)", combined, re.I)
            candidates: list[Path] = []
            if m_sid:
                sdir = CODEX_GEN_DIR / m_sid.group(1)
                if sdir.exists():
                    candidates = sorted(
                        [p for p in sdir.glob("*") if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}],
                        key=lambda x: x.stat().st_mtime,
                    )
            if not candidates:
                # 2. Fallback: parse explicit path from stdout
                m_path = re.findall(r"(/[^\s'\"]+generated_images/[^\s'\"]+\.(?:png|jpg|jpeg|webp))", combined, re.I)
                for mp in m_path:
                    cand = Path(mp)
                    if cand.exists():
                        candidates.append(cand)
            if not candidates:
                # 3. Fallback: diff snapshot
                after = snapshot_generated()
                candidates = sorted(
                    [p for p, mt in after.items() if p not in before or mt > before[p]],
                    key=lambda x: x.stat().st_mtime,
                )
            if candidates:
                chosen = candidates[-1]
                out_png.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(chosen, out_png)
                return out_png
            last_err = f"No generated image found in stdout/dir. Output tail:\n{combined[-600:]}"
        else:
            last_err = combined[-600:]
            if "429" in combined or "rate" in combined.lower() or "limit" in combined.lower():
                wait_s = 25 * attempt
                print(f"  [Rate limit] waiting {wait_s}s before retry {attempt+1}...", flush=True)
                time.sleep(wait_s)
                continue
        time.sleep(3)

    raise RuntimeError(f"Codex image_gen failed for {out_png.name}: {last_err}")


def normalize_master_2k(raw_img: Path, master_2k: Path) -> None:
    run_cmd([
        "ffmpeg", "-y", "-i", str(raw_img),
        "-vf", "scale=2048:1024:force_original_aspect_ratio=increase,crop=2048:1024",
        str(master_2k),
    ])


def slice_4_tiles(master_2k: Path, station_dir: Path) -> list[Path]:
    # 4 overlapping 1024x1024 (1:1) tiles covering 0..1024, 512..1536, 1024..2048, and 1536..2048+0..512
    tiles: list[Path] = []
    crops = [
        (0, "crop=1024:1024:0:0"),
        (1, "crop=1024:1024:512:0"),
        (2, "crop=1024:1024:1024:0"),
    ]
    for idx, vf in crops:
        out = station_dir / f"tile_{idx}_raw.png"
        run_cmd(["ffmpeg", "-y", "-i", str(master_2k), "-vf", vf, str(out)])
        tiles.append(out)

    # Tile 3 wraps across the 180-deg seam: right 512 + left 512
    out3 = station_dir / "tile_3_raw.png"
    run_cmd([
        "ffmpeg", "-y", "-i", str(master_2k),
        "-filter_complex", "[0:v]split=2[a][b];[a]crop=512:1024:1536:0[r];[b]crop=512:1024:0:0[l];[r][l]hstack=inputs=2",
        str(out3),
    ])
    tiles.append(out3)
    return tiles


def stitch_4k_webp(refined_tiles: list[Path], out_webp: Path, out_thumb: Path) -> None:
    """
    Each refined tile is scaled to 2048x2048 (matching 180 deg of the 4096x2048 4K equirectangular canvas).
    - Tile 0 centered at X=1024 (covers X: 0..2048)
    - Tile 1 centered at X=2048 (covers X: 1024..3072)
    - Tile 2 centered at X=3072 (covers X: 2048..4096)
    - Tile 3 centered at X=0/4096 (right half x=1024..2048 -> X: 0..1024, left half x=0..1024 -> X: 3072..4096)
    Overlapping 1024px quadrants are cross-blended smoothly across their middle 512px band so
    every tile keeps its center 512px at 100% and seams disappear completely.
    """
    with tempfile.TemporaryDirectory() as td:
        tdir = Path(td)
        scaled = []
        for i, tp in enumerate(refined_tiles):
            sp = tdir / f"s{i}.png"
            run_cmd(["ffmpeg", "-y", "-i", str(tp), "-vf", "scale=2048:2048:flags=lanczos", str(sp)])
            scaled.append(sp)

        # Build 4 quadrant strips (each 1024x2048) with 512px smooth center crossfade:
        # Q0 (X: 0..1024):   Tile 3 right half [1024..2048] -> Tile 0 left half [0..1024]
        # Q1 (X: 1024..2048): Tile 0 right half [1024..2048] -> Tile 1 left half [0..1024]
        # Q2 (X: 2048..3072): Tile 1 right half [1024..2048] -> Tile 2 left half [0..1024]
        # Q3 (X: 3072..4096): Tile 2 right half [1024..2048] -> Tile 3 left half [0..1024]
        pairs = [
            (scaled[3], scaled[0], tdir / "q0.png"),
            (scaled[0], scaled[1], tdir / "q1.png"),
            (scaled[1], scaled[2], tdir / "q2.png"),
            (scaled[2], scaled[3], tdir / "q3.png"),
        ]
        # Blend expression: for X in 0..256 -> A; X in 256..768 -> smooth mix A->B; X in 768..1024 -> B
        expr = "if(lt(X,256),A,if(gt(X,768),B,A*(1-(X-256)/512)+B*((X-256)/512)))"
        q_files = []
        for left_src, right_src, q_out in pairs:
            run_cmd([
                "ffmpeg", "-y", "-i", str(left_src), "-i", str(right_src),
                "-filter_complex",
                f"[0:v]crop=1024:2048:1024:0[a];[1:v]crop=1024:2048:0:0[b];[a][b]blend=all_expr='{expr}'",
                str(q_out),
            ])
            q_files.append(q_out)

        stitched_png = tdir / "stitched_4k.png"
        run_cmd([
            "ffmpeg", "-y",
            "-i", str(q_files[0]), "-i", str(q_files[1]), "-i", str(q_files[2]), "-i", str(q_files[3]),
            "-filter_complex", "[0:v][1:v][2:v][3:v]hstack=inputs=4,cas=0.22",
            str(stitched_png),
        ])

        run_cmd(["cwebp", "-quiet", "-q", "85", str(stitched_png), "-o", str(out_webp)])
        run_cmd(["cwebp", "-quiet", "-resize", "400", "200", "-q", "78", str(stitched_png), "-o", str(out_thumb)])


def process_station(station_id: str, skip_existing: bool = True) -> Path:
    cfg = STATIONS[station_id]
    sdir = WORK_DIR / station_id
    sdir.mkdir(parents=True, exist_ok=True)
    out_webp = PANOS_DIR / f"{station_id}.webp"
    out_thumb = THUMBS_DIR / f"{station_id}.webp"

    if skip_existing and (sdir / "DONE.marker").exists() and out_webp.exists():
        print(f"[{station_id}] Already 4K-completed, skipping.", flush=True)
        return out_webp

    refs = [SAN / r for r in cfg["refs"]]
    for r in refs:
        if not r.exists():
            raise FileNotFoundError(f"Missing reference image: {r}")

    print(f"[{station_id}] Stage 1: Synthesizing Master Panorama via ChatGPT Image...", flush=True)
    master_raw = run_codex_imagegen(cfg["master_prompt"], refs, sdir / "master_raw.png")
    master_2k = sdir / "master_2k.png"
    normalize_master_2k(master_raw, master_2k)

    print(f"[{station_id}] Stage 2: Slicing 4 overlapping 1:1 tiles & refining to 4K...", flush=True)
    raw_tiles = slice_4_tiles(master_2k, sdir)

    refined_tiles: list[Path] = []
    # Refine tiles sequentially or 2-at-a-time per station to stay gentle on rate limits
    for idx, tpath in enumerate(raw_tiles):
        mat_ref = refs[idx % len(refs)]
        t_prompt = (
            f"Create an ultra-sharp, high-resolution 1:1 square architectural photograph that faithfully preserves "
            f"the EXACT camera framing, horizon height, perspective lines, colors, and object positions of the first reference image ({tpath.name}), "
            f"while dramatically increasing crisp surface detail and photorealism using material fidelity from the second reference image ({mat_ref.name}). "
            f"Focus on sharp details: {cfg['tile_hint']}. "
            f"Do NOT change the layout, do NOT add borders or text overlays, keep seamless edge continuity."
        )
        ref_out = run_codex_imagegen(t_prompt, [tpath, mat_ref], sdir / f"tile_{idx}_refined.png")
        refined_tiles.append(ref_out)

    print(f"[{station_id}] Stitching 4K (4096x2048) WebP...", flush=True)
    stitch_4k_webp(refined_tiles, out_webp, out_thumb)
    (sdir / "DONE.marker").write_text("4096x2048\n")
    print(f"[{station_id}] DONE -> {out_webp} ({out_webp.stat().st_size // 1024} KB)", flush=True)
    return out_webp


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--stations", default="all", help="Comma-separated station IDs or 'all'")
    parser.add_argument("--workers", type=int, default=2, help="Parallel stations per run")
    parser.add_argument("--no-skip", action="store_true", help="Regenerate even if DONE.marker exists")
    args = parser.parse_args()

    ids = list(STATIONS.keys()) if args.stations == "all" else [s.strip() for s in args.stations.split(",") if s.strip()]
    for sid in ids:
        if sid not in STATIONS:
            print(f"Unknown station: {sid}", file=sys.stderr)
            return 1

    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as ex:
        futs = {ex.submit(process_station, sid, not args.no_skip): sid for sid in ids}
        for fut in as_completed(futs):
            sid = futs[fut]
            fut.result()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
