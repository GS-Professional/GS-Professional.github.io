# Goru Sanjay — cinematic portfolio

A personal software engineering and applied AI portfolio, built around an immersive scroll-linked Canvas sequence. The design combines dual-tone studio lighting and a professional portrait, a sticky hero, restrained typography, and a glass-like grid of actual GitHub projects.

This design is an independent branch. It does not overwrite the production site or any earlier design.

## Experience

- Scroll through a cinematic introduction with three changing text overlays. The desktop film occupies 500 viewport heights; mobile uses a shorter sequence.
- Jump directly to selected projects, education, and focus areas through the navigation or **Skip to work** link.
- Open each repository or expand its technical highlights. All four projects are publicly listed on GitHub.
- Mobile-friendly layout, keyboard-visible focus, a skip link, and a static reduced-motion experience.
- Lenis smooths wheel scrolling and section navigation without transforming the document. Touch swipes, keyboard and scrollbar retain native behavior; reduced-motion preference disables Lenis.

The hero uses a background-removed, studio-style edit of the portrait supplied by the portfolio owner; the original room background is not included. The project-card illustrations are conceptual UI graphics, not product screenshots.

## Architecture

```mermaid
flowchart TD
    A["Next.js static page"] --> B["Navigation and profile content"]
    A --> C["Sticky scroll region"]
    C --> K["Lenis document scroll"]
    K --> D["Framer Motion scroll progress"]
    D --> E["90-step frame index"]
    E --> F["Canvas renderer"]
    G["Preloaded transparent WebP portrait"] --> F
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
| `lib/frames.ts` | Pure frame mapping, easing and portrait placement |
| `public/sequence/` | Optimized transparent portrait |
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

The hero animates the same background-removed portrait over 90 logical scroll steps with gentle camera scaling, depth-like movement, and shifting blue/amber studio glows. The face is not warped or rotated; this is a scroll-driven presentation of a still photograph rather than 3D footage. Replace `public/sequence/portrait.webp` with a transparent portrait to update the visual.

Lenis uses native document scrolling so the sticky Canvas and Framer Motion share the actual scroll position. Anchor navigation preserves the URL fragment and focuses its destination; the controller is disposed when unmounted.

The CSS poster remains available if JavaScript or the image preloader fails. Canvas rendering is capped at two device pixels per CSS pixel and a 2300-pixel maximum edge. Fonts are bundled at build time, rather than fetched from a third-party CDN.

## Verification

The production static export and TypeScript checks pass. Pure frame logic tests check index boundaries, easing monotonicity and cover geometry and portrait placement.

The browser smoke test uses Python Playwright. With the preview server running, install Playwright and Chromium, then run:

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser-smoke.py
```

It checks desktop (1440×900), phone (390×844), and compact phone (360×640) sizes; Lenis wheel smoothing, scroll-linked frame indices, responsive overflow, smooth anchor navigation, expandable project details, reduced motion, and browser errors.
