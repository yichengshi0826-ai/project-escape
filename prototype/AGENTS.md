# Prototype Instructions

Run the local server yourself and open the preview in the in-app browser. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## Project Decisions

- Use `public/assets/object-index-atelier-final.png` as the current Phase 1 homepage source of truth. Keep `public/assets/object-index-atelier.png`, `public/assets/object-index-atelier-fashion-music-v2.png`, `public/assets/object-index-atelier-v3.png`, `public/assets/object-index-atelier-v4.png`, and `public/assets/object-index-atelier-v5.png` as earlier references/backstops.
- The user prefers the original Object Index Atelier mood over the darker sharpened version. Preserve the light off-white / silver tabletop mood, airy object spacing, and high-fashion editorial desk feeling.
- Do not drift toward cyberpunk, a dark terminal, a generic portfolio grid, or a Raf-like fixed left rail plus right metadata panel.
- Build this as a phased personal site: first the interactive homepage, then lightweight themed rooms, then real content. Homepage interaction should feel like touching physical objects: hover highlights the object and updates the system readout; click pushes the camera into that object and opens its Channel layer in-place rather than jumping to a generic page or lower option box.
- Fashion should carry Rick Owens influence through atmosphere, material, black garment weight, archive language, and a realistic tag system rather than trying to depict a specific product. Current direction is an obscured black garment sealed inside a crinkled clothing archive bag; the garment should be hazy and not identifiable as a named Rick Owens item. When visible, tag structure should be restrained: layered stone-gray paper tags, black cord, barcode/product-code sticker, narrow vertical tag, and subtle signature-style detail. Do not use a fake logo collage or a clean product card.
- Music should sample Lil Uzi Vert / Pink Tape through translated visual cues: black field with white stars, hot-pink and white horizontal stripe fragments, pink tape scraps, warning-label language, spiked waveform energy, and minidisc/CD slip details. Do not copy album art directly or include the artist figure.
- AI should use the user's preferred Absent Dossier direction with no human face. Its central identity mark should use the denser Joy Division / Unknown Pleasures white-line mountain waveform reference supplied by the user, interpreted as scientific signal language rather than copied album art.
- Profile should use the user's preferred Anti-Portrait Index direction: no human photo, redacted portrait field, torn vellum/paper, barcode, initials, date stamps, seal, and identity-as-archive language.
- The Music insert playlist should favor Ye, Playboi Carti, and Lil Uzi Vert song titles.
- Replace Reading with Game. Game should feel like a high-fashion Y2K archive object, using translucent handheld hardware, cartridges, memory cards, save-file language, pixel/CRT texture, and cable details rather than neon gamer branding or recognizable game IP.
- The homepage objects should not all read as equal black rectangles from a distance. Preserve the editorial tabletop but vary object order, silhouette, scale, material, and rotation so the six hotspots feel like distinct physical artifacts.
- The confirmed homepage direction is Stage 1: a 2.5D Object Index desktop. Build the feeling of depth with the existing tabletop visual system, object hit zones, subtle parallax, focus states, system readouts, and click-to-open archive layers before considering a full Three.js room.
- References should be used as principles rather than sources to copy: Snokke for workspace-like object exploration, Aimee's Papercraft World for coherent worldbuilding, and Giats for refined motion pacing. Do not copy their assets, layouts, or brand identities.
