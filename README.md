# Particle Portfolio

A single-page, scroll-driven WebGL portfolio. One fixed Three.js canvas holds a single particle system that morphs between shapes as you scroll, while normal HTML text and cards scroll over it.

**Stack:** Vite + TypeScript, Three.js, GSAP + ScrollTrigger, Lenis. No UI framework.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173 (also exposed on your LAN for phone testing)
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

## How it works

| Scroll stage | Particle shape | HTML on top |
|---|---|---|
| 1. Hero | Head-and-shoulders silhouette (from `silhouette.png`) | Name top-left, title top-right; mouse parallax |
| 2. Globe | Sphere with lat/long hints, slowly spinning | "Working globally" / "Available everywhere" on an SVG `textPath` ring |
| 3. Location | Country outline (from `italy.svg`) | Small caption, bottom-right |
| 4. Approach | Loose drifting ribbons | Paragraph on the right |
| 5. Selected works | Faint wisp | Horizontal strip of 5 cards, wavy frames scaled by scroll velocity |
| 6. Outro | Rough rectangle frame around the email | "And still working on plenty more." → contact + footer |

- **One master ScrollTrigger** (`src/scroll/timeline.ts`) pins the 100vh stage and scrubs a GSAP timeline. That timeline tweens `system.state.progress` (0 → 5) and every panel's in/out animation, including the works strip's `x`.
- **Particles** (`src/particles/ParticleSystem.ts`): every shape is a `Float32Array` target-position attribute. Only two are bound at a time (`aFrom` / `aTo`): the CPU swaps them when `floor(progress)` changes, and the shader blends with the fractional part (`uLocal`).
- **Vertex shader** (`src/particles/shaders.ts`):
  - Each point gets a staggered local progress (random seed mixed with a low-frequency spatial noise field), eased with smoothstep.
  - 3D simplex-noise displacement that peaks mid-transition.
  - Mouse repulsion in world space.
  - Depth-attenuated point size, with DPR capped.
- **Fragment shader:** soft round points, low alpha, normal blending.
- **Shape sampling** (`src/particles/shapes.ts → sampleImage`):
  - Draws an image or SVG into a hidden 2D canvas, reads the pixels and rejection-samples points where alpha > threshold.
  - `edgeBias` puts a share of the points on the outline so silhouettes and maps read clearly.
  - The sphere, ribbons, wisp and frame are procedural.
- **Contact frame** is rebuilt on resize from the email element's layout rect, so it always hugs the address.
- **Preloader:** points start as a Gaussian noise cloud (`aNoise`) and assemble into the silhouette via `uIntro`.
- **Accessibility and performance:**
  - `prefers-reduced-motion`: 20k points, no noise, parallax or repulsion, and native scroll instead of Lenis. Shapes and text crossfade instead of morphing or sliding.
  - Mobile (coarse pointer or ≤ 768px): 36k points and DPR ≤ 1.75; shapes scale down to fit narrow screens.
  - Rendering pauses when the tab is hidden (`visibilitychange`).

```
src/
  main.ts                 bootstrap: preloader, shapes, timeline, resize, visibility
  style.css
  particles/
    config.ts             ← tuning knobs
    ParticleSystem.ts     renderer, geometry, uniforms, render loop
    shaders.ts            vertex + fragment GLSL
    shapes.ts             image sampler + procedural shapes
  scroll/
    timeline.ts           the pinned master ScrollTrigger + section choreography
    smooth.ts             Lenis ↔ GSAP ticker wiring
  sections/
    data.ts               project list (placeholder)
    hero.ts globe.ts works.ts contact.ts
public/                   placeholder assets (see below)
```

## Placeholders to swap

Everything below is fictional or generic. Replace it before publishing.

| What | Where | Notes |
|---|---|---|
| Name "Your Name" | `index.html` (title, hero, footer), meta description | |
| Title "Creative Frontend Developer" | `index.html` | |
| Portrait silhouette | `public/silhouette.png` | Any **transparent PNG or SVG**; the opaque area becomes particles. A cut-out photo works too. Tune `height`, `offset`, `edgeBias` in `src/main.ts`. |
| Country outline | `public/italy.svg` | Hand-approximated, not cartographically accurate. Use any filled country shape on a transparent background. Update `ASSETS.map` in `src/main.ts` if you rename it. |
| Location caption | `index.html` → `.location` | |
| Approach copy | `index.html` → `.approach-copy` | |
| Projects (client, year, frame colour, image, link) | `src/sections/data.ts` | Fictional clients |
| Project images | `public/works/work-1.svg` … `work-5.svg` | Abstract gradient placeholders, any 4:3 image |
| Email `hello@example.com` | `index.html` → `.contact-email` (text + `mailto:`) | The particle frame resizes to fit automatically |
| LinkedIn link | `index.html` → `.contact-alt a` | Currently points to linkedin.com |
| Favicon | `public/favicon.svg` | |

## Tuning

All knobs are in `src/particles/config.ts`:

| Knob | Default | Effect |
|---|---|---|
| `count` | 80k desktop / 36k mobile / 20k reduced motion | Total points. Density and GPU cost scale linearly. |
| `pointSize`, `opacity`, `color` | 2.1 px, 0.62, `#d9d9de` | Size and softness of the dust. Bigger points need lower opacity. |
| `stagger` | 0.55 | 0 makes every point move in lock-step (plain lerp). ~0.7 gives a long, organic dissolve. Must be < 1. |
| `easePower` | 1.6 | Per-point easing on top of smoothstep. 1 = plain smoothstep; 2–3 = snappier middle with softer starts and ends. |
| `noiseRest` | 0.018 | Shimmer while a shape is at rest. Keep it small or shapes look fuzzy. |
| `noiseMorph` | 0.55 | Extra displacement at the midpoint of a transition (the "dust storm"). |
| `noiseScale` | 0.55 | Spatial frequency of the noise. Higher = finer, grainier turbulence. |
| `mouseRadius`, `mouseStrength` | 0.6, 0.22 | Cursor repulsion (world units). Set strength to 0 to disable. |
| `parallax` | 0.22 rad | Hero tilt with the mouse. |
| `globeSpin` | 0.12 rad/s | Sphere rotation speed. |
| `maxDpr` | 2 / 1.75 | Pixel-ratio cap. |

Other places to adjust:

- **Scroll length and pacing:** `SCREENS_PER_UNIT` and the `at` positions in `src/scroll/timeline.ts`. Each `morph(shape, at, duration)` call is one transition.
- **Per-shape behaviour:** `rotation`, `drift` and `alpha` on each entry in the `shapes` array in `src/main.ts`. For example, the works wisp uses `alpha: 0.3`.
- **Card wave distortion:** `REST` / `MAX` in `src/sections/works.ts` (displacement px at rest and at full speed), and `baseFrequency` on `#wavy` in `index.html`.
- **Shape order** must match `SHAPE` in `src/scroll/timeline.ts`.
