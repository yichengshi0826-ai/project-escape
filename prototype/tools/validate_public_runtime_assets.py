from __future__ import annotations

import argparse
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]

DISALLOWED_PUBLIC_DIRS = {
    "concepts",
    "parallel",
    "references",
    "research",
    "tmp",
}

REQUIRED_PUBLIC_FILES = [
    ROOT / "public" / "_redirects",
    ROOT / "public" / "assets" / "music-sky-cabinet-v1.glb",
    ROOT / "public" / "assets" / "music-slots" / "manifest.json",
]


def fail(message: str) -> None:
    raise SystemExit(message)


def validate_public() -> None:
    public_dir = ROOT / "public"
    if not public_dir.exists():
        fail(f"Missing public directory: {public_dir}")

    present_disallowed = sorted(path.name for path in public_dir.iterdir() if path.is_dir() and path.name in DISALLOWED_PUBLIC_DIRS)
    if present_disallowed:
        fail(f"Non-runtime public directories would be copied into dist: {', '.join(present_disallowed)}")

    missing = [path for path in REQUIRED_PUBLIC_FILES if not path.exists()]
    if missing:
        fail("Missing required public runtime files: " + ", ".join(str(path.relative_to(ROOT)) for path in missing))


def validate_dist() -> None:
    dist_dir = ROOT / "dist"
    if not dist_dir.exists():
        return

    copied_disallowed = sorted(path.name for path in dist_dir.iterdir() if path.is_dir() and path.name in DISALLOWED_PUBLIC_DIRS)
    if copied_disallowed:
        fail(f"Non-runtime directories are present in dist: {', '.join(copied_disallowed)}")

    redirects = dist_dir / "_redirects"
    if not redirects.exists():
        fail("Missing dist/_redirects after build; direct /music loads may fail on static hosts.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate prototype public runtime assets for deployable builds.")
    parser.add_argument("--public-only", action="store_true", help="Skip dist checks before a fresh build is generated.")
    args = parser.parse_args()

    validate_public()
    if not args.public_only:
        validate_dist()
    print("Validated public runtime assets and deploy fallback files.")


if __name__ == "__main__":
    main()
