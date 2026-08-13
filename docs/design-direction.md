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
- React Three Fiber scene organization
- Blender/Krita-driven asset pipeline
- scroll-driven camera paths and lightweight global state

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

## Technical Reference Notes

These notes record current learning targets and should guide future implementation experiments.

### Music Channel: Snokke-like 3D Space

The Music channel is the first candidate for a richer 3D room or object-space inspired by Snokke's Interactive Workspace.

Relevant techniques to study or adapt:

- Three.js as the main 3D runtime
- Blender-made GLB room and object assets
- baked textures, screen textures, environment maps, and UI textures
- raycaster-based hover and click detection for 3D objects
- active-object classes or equivalent object modules for albums, posters, devices, controls, and props
- camera modes for room view, object focus, and close inspection
- Theatre.js or GSAP for authored intro and camera transitions
- Tweakpane or a similar debug panel while tuning camera, light, and interaction values
- audio feedback and music metadata without bundling copyrighted music files
- optional physics only if the Music space later needs draggable or playful objects

The goal is not to clone Snokke's room. The useful pattern is a compact 3D space where objects feel operable and personal.

### Other Channels: Aimee-style Asset Pipeline

Future channel worlds may use techniques from Aimee's Papercraft World when the site needs stronger handcrafted scene identity.

Relevant techniques to study or adapt:

- React, Vite, Three.js, React Three Fiber, and Drei
- GSAP and ScrollTrigger for timeline and scroll-linked motion
- Lenis for smooth or controlled scroll
- Zustand for camera, loading, panel, and interaction state
- Blender for scene modeling and staging
- Krita or similar tools for custom texture and material artwork
- gltfjsx to convert GLB assets into React components
- KTX2/Basis and WebP for compressed texture delivery
- CatmullRomCurve3 camera paths for guided scene movement
- Suspense and a dedicated loading screen for heavy assets
- separate desktop and mobile camera/responsive behavior

The goal is not to copy the papercraft visual style. The useful pattern is a coherent asset pipeline where every module feels like part of one authored world.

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

- AI: method archive, prompt/constraint/output/review evidence, evaluation atelier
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
