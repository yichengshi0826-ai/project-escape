# Design Direction

This document records the confirmed visual and interaction direction for the Project Escape personal site.

## Confirmed Direction

The homepage should become a **2.5D Object Index desktop**.

It should feel like a high-fashion archive worktable rather than a normal developer portfolio, a cyberpunk console, or a generic 3D room.

The first screen should show a tactile editorial desktop with six physical objects. Each object represents one channel:

- Profile
- AI
- Fashion
- Music
- Game
- Devlog

The visitor should feel like they are touching and opening archive objects, not clicking menu cards.

## Reference Logic

These references are inspiration for structure and craft, not sources to copy.

### Snokke Interactive Workspace

Useful for:

- workspace-like navigation
- spatial browsing instead of page-list browsing
- object-driven discovery

Do not copy:

- exact layout
- visual identity
- object set

### Aimee's Papercraft World

Useful for:

- strong worldbuilding
- each section feeling like part of one visual universe
- materials carrying the brand personality

Do not copy:

- papercraft style
- whimsical tone
- seasonal illustration system

### Giats Portfolio

Useful for:

- refined transition rhythm
- cinematic pacing
- polished motion timing

Do not copy:

- overall brand style
- page composition
- animation sequences directly

## Visual Principles

- Keep the light off-white and silver tabletop mood.
- Use realistic archive materials: paper, vellum, tags, sleeves, tape, plastic, labels, barcode stickers, product-code marks, signal readouts.
- Preserve the high-fashion editorial desk feeling already established in the prototype.
- Make every channel object visually distinct in silhouette, scale, rotation, and material.
- Keep the interface restrained. Let objects and motion carry the experience.
- Avoid decorative gradients, generic portfolio cards, dark terminal UI, cyberpunk styling, and recognizable copied IP.

## Interaction Principles

The homepage interaction should behave like touching physical objects.

Expected interaction model:

- Hover focuses an object.
- Hover slightly changes light, scale, depth, shadow, or blur.
- A system readout updates with the active channel.
- Click pushes the camera toward the selected object.
- The selected channel opens in place as an archive layer.
- Return closes the layer and settles back to the desktop.

The interaction should feel deliberate and cinematic, not noisy.

## Motion Principles

Target motion feel:

- hover response: 150-250ms
- object focus: subtle scale, parallax, and shadow shift
- channel open: 600-900ms
- return transition: 500-800ms
- text reveal: staggered, quiet, readable

Use motion to create attention and depth. Do not animate everything at once.

## Implementation Ladder

### Stage 1: 2.5D Desktop

Goal: make the current homepage feel spatial and touchable without rebuilding the site as full 3D.

Likely techniques:

- existing desktop image as the base scene
- transparent object hit zones
- CSS transforms and perspective
- GSAP or similar for timeline-based focus and channel opening
- subtle cursor-based parallax
- channel overlay layers

### Stage 2: Channel Worlds

Goal: let each object open into a small themed archive surface.

Examples:

- AI: absent dossier, signal waveform, experiment notes
- Fashion: obscured garment archive, tags, material notes
- Music: tape scraps, star field fragments, playlist insert
- Game: handheld hardware, save-file language, memory cards
- Profile: anti-portrait identity dossier
- Devlog: build records, changelog, issue trail

### Stage 3: Selective Real 3D

Goal: add real 3D only where it improves the experience.

Possible uses:

- one or two hero objects modeled in 3D
- depth-aware lighting
- camera motion for selected moments
- WebGL shader details for signal or scan effects

Avoid making the entire site a 3D room unless the design later proves it needs that.

## Non-Goals

- Do not make this an AI escape-room game.
- Do not turn the homepage into a generic developer portfolio grid.
- Do not make the first version a full 3D room.
- Do not copy any reference site's visual identity or assets.
- Do not overbuild before the core homepage interaction feels good.

## Next Design Step

Build the Stage 1 homepage interaction:

1. Define the six object hit zones.
2. Add object focus and system readout behavior.
3. Add click-to-open channel layers.
4. Verify desktop and mobile usability.
5. Record the iteration in a devlog.

