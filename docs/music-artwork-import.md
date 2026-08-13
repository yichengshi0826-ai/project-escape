# Music Artwork Import

This note documents how `/music` album and poster artwork enters the 3D room.

The current room intentionally ships with blank album/poster slots. Real artwork should be added only when the user provides the final files.

## Runtime Location

Put artwork files here:

```text
prototype/public/assets/music-slots/
```

Supported image extensions:

```text
.avif
.jpeg
.jpg
.png
.webp
```

Use relative filenames in:

```text
prototype/public/assets/music-slots/manifest.json
```

Do not use absolute paths, parent-directory paths, or files outside `music-slots/`.

Runtime fitting uses `cover`: images keep their original proportions and are cropped to the 3D slot surface instead of being stretched. Keep important faces/text/logos near the center safe area.

## Stable Slot IDs

Album slots:

```text
album-slot-01
album-slot-02
album-slot-03
album-slot-04
album-slot-05
album-slot-06
```

Poster slots:

```text
poster-slot-01
poster-slot-02
poster-slot-03
```

These ids map to fixed `_slot_art` planes in the exported GLB. Keep them stable so artwork can be swapped without changing the Blender room.

## Slot Contract

The manifest records the exact 3D surface each image maps to. Album images can stay square; the runtime will crop them into the physical frame shape. Poster images should match the recommended ratio more closely because their frames are taller or wider.

| Slot | Current Label | Kind | Recommended Pixels | Display Aspect | GLB Surface |
| --- | --- | --- | --- | --- | --- |
| `album-slot-01` | Yeezus | album cover | `1600 x 1600` | `1.328` | `cabinet_frame_left_slot_art` |
| `album-slot-02` | Die Lit | album cover | `1600 x 1600` | `1.073` | `cabinet_frame_front_slot_art` |
| `album-slot-03` | Whole Lotta Red | album cover | `1600 x 1600` | `1.476` | `loose_album_stack_slot_art` |
| `album-slot-04` | Pink Tape | album cover | `1600 x 1600` | `0.835` | `small_round_table_frame_slot_art` |
| `album-slot-05` | Luv Is Rage 2 | album cover | `1600 x 1600` | `0.802` | `crate_frame_right_slot_art` |
| `album-slot-06` | Donda | album cover | `1600 x 1600` | `1.160` | `record_crate_3_album_slot_art` |
| `poster-slot-01` | Pink Star Map | poster | `1000 x 2480` | `0.403` | `wall_frame_tall_gold_slot_art` |
| `poster-slot-02` | Red Night Flyer | poster | `900 x 3060` | `0.294` | `wall_frame_tall_dark_slot_art` |
| `poster-slot-03` | Black Field Note | poster | `1800 x 1097` | `1.641` | `wall_frame_right_wide_slot_art` |

## Naming

Use clear lowercase filenames with hyphens, for example:

```text
yeezus-cover.png
pink-tape-cover.webp
donda-poster-wide.jpg
```

Then set the matching `image` field in `manifest.json`:

```json
"album-slot-01": {
  "label": "Yeezus",
  "kind": "album-cover",
  "fit": "cover",
  "displayAspect": 1.328,
  "sourceAspect": 1,
  "recommendedPixels": {
    "width": 1600,
    "height": 1600
  },
  "surfaces": [
    "cabinet_frame_left_slot_art"
  ],
  "image": "yeezus-cover.png"
}
```

## Checks

Before build, run:

```bash
cd prototype
npm run validate:music-slots
```

After all artwork has been imported, run the stricter check:

```bash
python3 tools/validate_music_slots.py --require-filled
```

For a release check, run:

```bash
npm run verify:music
```

That release check now runs both the normal blank-slot room and a QA-only artwork injection pass. The injection pass does not edit `manifest.json`; it temporarily feeds the browser one square album PNG and one tall poster PNG, then verifies that the images reach the GLB slot planes and use `cover` fitting instead of stretching.

To run just the artwork-injection browser check:

```bash
npm run qa:music-slot-art-runtime
```
