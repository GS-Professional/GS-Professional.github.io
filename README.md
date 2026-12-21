# Goru Sanjay — cinematic portfolio

A personal software engineering and applied AI portfolio, built around an immersive scroll-linked Canvas sequence. The design combines dual-tone studio lighting and an animated, stylized 3D avatar, a sticky hero, restrained typography, and a glass-like grid of actual GitHub projects.

This design is an independent branch. It does not overwrite the production site or any earlier design.

## Experience

- Scroll through a cinematic introduction with two scenes. The scroll region spans 3 viewport heights.
- Use the navigation to jump to personal projects, education and skills, achievements or contact details.
- Open each repository or expand its technical highlights. All four projects are publicly listed on GitHub.
- Mobile-friendly layout, keyboard-visible focus, a skip link, and a static reduced-motion experience.
- Lenis smooths wheel scrolling and section navigation without transforming the document. Touch swipes, keyboard and scrollbar retain native behavior; reduced-motion preference disables Lenis.

The greeting uses an animated avatar and an illustrated coastal sunset. As you scroll, six poses show Sanjay turning and putting on a backpack before an eight-frame walk cycle takes him toward a stylized rendering of NITK Surathkal based on a [campus reference](https://collegedunia.com/university/25620-national-institute-of-technology-nitk-surathkal/gallery). The project-card illustrations are conceptual UI graphics, not product screenshots.

## Architecture

```mermaid
flowchart TD
    A["Next.js static page"] --> B["Navigation and profile content"]
    A --> C["Sticky scroll region"]
    C --> K["Lenis document scroll"]
    K --> D["Framer Motion scroll progress"]
    D --> E["Continuous scene blending"]
    E --> F["Canvas renderer"]
    G["Preloaded 3D-rendered avatar poses"] --> F
    D --> H["Parallax text overlays"]
    A --> I["Project grid and education"]
    A --> J["Static export in docs/"]
```

| Location | Responsibility |
| --- | --- |
| `app/` | App Router page, metadata, typography, responsive styles |
| `components/SmoothScroll.tsx` | Lenis lifecycle, eased wheel and anchor navigation, reduced-motion fallback |
| `components/ScrollyCanvas.tsx` | Sticky canvas, preloading, resize/CSS-poster fallback, frame mapping |
| `components/Overlay.tsx` | Motion-based scene opacity and vertical parallax |
| `components/Projects.tsx` | Linked project cards and expandable technical details |
| `lib/portfolio.ts` | Profile, public repositories, education and technical interests |
| `lib/frames.ts` | Pure frame mapping, scene timing, easing and avatar placement |
| `lib/avatar-motion.ts` | Hand wave, backpack turn and campus walk cycle |
| `public/sequence/` | Coastal sunset, waving avatar, turn sequence, campus and walking frames |
| `docs/` | Prebuilt GitHub Pages-compatible static deployment |

## Run locally

Requires Node.js 20+ and npm; no API key, backend, or database is required.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The preview command serves the static export at http://localhost:4173.

## GitHub Pages

`docs/` already contains the static export and `.nojekyll`, so a rebuild in GitHub Actions is not required for this branch.

To preview as the published user site, select **Settings → Pages → Deploy from a branch → design/cinematic-scroll → /docs**. This intentionally changes the live Pages deployment; only do it when you are ready. For later content changes, run `npm run export:pages` and commit the refreshed `docs/` directory.

## Customize

Update `lib/portfolio.ts` for content. The public profile is the source of the display name and education; project descriptions are based on each repository's README. The design deliberately excludes private repositories and unverified employment, metrics, or contact details.

The greeting rotates a single hand around the wrist with a small overlap at the joint. Scroll progress controls the transition, camera push and eight-frame walk. The glass doors slide apart before the threshold and close in front of the character inside the hall. Each scroll position draws one pose to avoid ghosting. The canvas follows the device pixel ratio up to 16 megapixels and 8192 pixels per edge. The frame index is only for diagnostics. Idle motion runs at about 30 fps and pauses offscreen. Reduced motion shows a static greeting.

Edit the education, achievement cards and contact values in `lib/portfolio.ts`. Empty contact values render as inactive placeholders. The ratings and problem count are manually maintained.

Lenis uses native document scrolling so the sticky Canvas and Framer Motion share the actual scroll position. Anchor navigation preserves the URL fragment and focuses its destination; the controller is disposed when unmounted.

The CSS poster remains available if JavaScript or the image preloader fails. Canvas rendering is capped at 1.75 device pixels per CSS pixel and a 2100-pixel maximum edge. Fonts are bundled at build time, rather than fetched from a third-party CDN.

## Verification

The production static export and TypeScript checks pass. Pure frame logic tests check index boundaries, easing monotonicity, avatar placement, reversible scene timing and hand-wave bounds.

The browser smoke test uses Python Playwright. With the preview server running, install Playwright and Chromium, then run:

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser-smoke.py
```

It checks desktop (1440×900), phone (390×844), and compact phone (360×640) sizes; Lenis wheel smoothing, scroll-linked frame indices, responsive overflow, smooth anchor navigation, expandable project details, reduced motion, and browser errors.

The seven achievement illustrations are original compositions. The platform and organizer marks are stored in `public/marks/`, with the original image URLs in `sources.txt`. These illustrations are not score reports or certificates.
