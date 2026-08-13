from __future__ import annotations

from collections import Counter

from validate_music_slots import GLB, read_glb_node_names


EXPECTED_FOCUS_TARGETS = {
    "poster:star-map": ("poster", ("wall_frame_tall_gold",)),
    "poster:red-flyer": ("poster", ("wall_frame_tall_dark",)),
    "poster:black-field": ("poster", ("wall_frame_right_wide",)),
    "album:yeezus": ("album", ("cabinet_frame_left",)),
    "album:die-lit": ("album", ("cabinet_frame_front",)),
    "album:whole-lotta-red": ("album", ("loose_album_stack",)),
    "album:pink-tape": ("album", ("small_round_table_frame",)),
    "album:luv-is-rage-2": ("album", ("crate_frame_right",)),
    "album:donda": ("album", ("record_crate_3_album",)),
    "object:mascot": ("object", ("graduation_inspired_original_mascot",)),
    "object:cabinet": ("object", ("cream_curved_cabinet_body", "cabinet_drawer_", "cabinet_handle_", "cabinet_brass_top_rail")),
    "object:sky-window": (
        "object",
        ("runtime_sunset_sky_art_plane", "gallery_sky_window_frame_", "gallery_sky_pin_star_"),
    ),
}

EXPECTED_TYPE_COUNTS = {
    "album": 6,
    "poster": 3,
    "object": 3,
}

RUNTIME_TARGETS = {
    "runtime_sunset_sky_art_plane",
}


def matches_target(node_names: set[str], target_name: str) -> bool:
    return target_name in node_names or any(name.startswith(target_name) for name in node_names)


def main() -> int:
    errors: list[str] = []
    node_names = read_glb_node_names(GLB)

    type_counts = Counter(target_type for target_type, _target_names in EXPECTED_FOCUS_TARGETS.values())
    for target_type, expected_count in EXPECTED_TYPE_COUNTS.items():
        actual_count = type_counts[target_type]
        if actual_count != expected_count:
            errors.append(f"{target_type} focus target count must be {expected_count}, got {actual_count}")

    for target_id, (target_type, target_names) in EXPECTED_FOCUS_TARGETS.items():
        if not target_names:
            errors.append(f"{target_id} must define at least one target name")
            continue

        for target_name in target_names:
            if target_name in RUNTIME_TARGETS:
                continue
            if not matches_target(node_names, target_name):
                errors.append(f"{target_id} {target_type} GLB target is missing: {target_name}")

    if errors:
        print("Music scene interaction validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    glb_target_count = sum(
        1
        for _target_type, target_names in EXPECTED_FOCUS_TARGETS.values()
        for target_name in target_names
        if target_name not in RUNTIME_TARGETS
    )
    print(
        "Validated "
        f"{len(EXPECTED_FOCUS_TARGETS)} music focus targets "
        f"({EXPECTED_TYPE_COUNTS['album']} albums, {EXPECTED_TYPE_COUNTS['poster']} posters, "
        f"{EXPECTED_TYPE_COUNTS['object']} objects) and {glb_target_count} GLB target bindings."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
