# Episode 00 environments — provenance

These four original raster environments were generated for PROJECT ZERO with the
built-in `image_gen` tool. Main room: new generation. Window, bay and alert: reference
edits using the generated main room to keep its architecture and palette consistent.
No existing game's assets were used as references. No SVG is listed as an environment.

| File (under public/story/project-zero/episode-00/) | Used by scenes | Raster source |
|---|---|---|
| research-module-main-1672.webp | blackout, room exploration, power restoration | exec-0e281ed8-5f7e-441b-9062-027285bafb53.png |
| nexus-window-view-1672.webp | window hotspot close-up | exec-982787bf-f97e-4904-8802-6903dcb0c9e8.png |
| drone-bay-closeup-1672.webp | drone hotspot, activation, observation, routes, dragging, reconstruction | exec-a59ec122-1dc9-493e-a5e7-131f101833d2.png |
| zero-event-alert-1672.webp | anomaly and ZERO EVENT | exec-ef2062de-9d69-4729-9128-2a260bc6ce82.png |

Each asset has optimized `-768.webp`, `-1280.webp`, and `-1672.webp` exports
and a full-size `.jpg` fallback, selected through responsive `<picture>`.
Browser canvas encoded WebP at quality 0.84 and JPEG at 0.87, with no
creative pixel edits.
Original PNGs remain in the Codex generated-images directory for this conversation.

The movable drone is original inline SVG. Route traces, power contacts, hotspots,
light overlays, HUD and dialogue are React/SVG/CSS interaction layers. They are not
claimed to be raster art. No character portrait, recorded voiceover or music track
was generated; audio uses the existing opt-in synthesized Story ambience/cues.

## Main generation prompt

Use case: stylized-concept. Create ONE original cinematic environment game background, landscape 16:9, no UI, no text or logos. PROJECT ZERO, NEXUS research module 03. A warm sophisticated sci-fi observation laboratory, intimate lived-in room, eye-level wide shot. Panoramic rounded window occupies the upper left and center, showing a beautiful layered futuristic city at blue dusk, amber windows, quiet distant transit lines. At lower left a compact angled physical console with a few turquoise lights; at lower right a tidy workbench with tools and a circular empty drone charging cradle. Middle and lower middle contain an uncluttered dark blue testing work surface, suitable for a moving game drone overlay. Brushed ivory metal, indigo ceramic, warm brass accents, soft amber practical lamps, tactile rounded objects, restrained cyan holographic details. Premium detailed 3D concept art with gentle painterly lighting, believable architecture, atmosphere of curiosity and calm after a minor power interruption. Very clear readable silhouettes, beautiful environmental storytelling and composition. No humans, no baked-in drone, no diagrams, no writing, no HUD, no collage, no existing game branding or imitation. Four interaction anchors must be clearly visible within central 80%: window, console, workbench, drone cradle. Keep bottom 15% relatively dark for later dialogue overlay. This is a production raster background, not a website screenshot.

## Reference edit briefs

- Window: same NEXUS city/tower grouping, blue dusk and amber lights; close framing
  through the same brass window edge. No console, people, text or UI. Landscape 16:9.
- Bay: close view of the same dark testing surface, lamp/tools at the edges and empty
  cradle on the left. Center 75% uncluttered for the interactive drone. Same materials,
  no baked-in drone or writing. Landscape 16:9.
- Alert: preserve the main room's camera, geometry and object placement; change only
  its lighting state. Dim warm lamps, muted red emergency light from the right,
  some city districts dark. No explosions, lightning, strobe, drone, text or UI.

## Visual validation

Verified the generated backgrounds and browser screenshots at 1440 × 900,
390 × 844 and 320 × 568. Portrait exploration uses a horizontal room panorama;
hotspots move with their objects. Missing image requests show an explicit retry
control rather than replacing these assets with vector placeholders.
