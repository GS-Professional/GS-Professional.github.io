# GS-Professional.github.io

A personal portfolio and extended-resume website for showcasing experience, skills, projects, and contact details.

## Overview

This repository contains a static, single-page personal website built with:
- `index.html` — content and structure
- `styles.css` — styling, layout, and animations
- `script.js` — interactions (scroll reveal, counters, navigation, progress bar)
- `assets/` — static assets (favicon, and your images)

## Run locally

Because this is a static site, you can serve it with any simple static file server.

Example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Customizing the content

The site currently uses demo/placeholder content. To personalize it:
1. Open `index.html` and replace the demo name, bio, experience, projects, education, and contact links.
2. Add your photo to `assets/` and replace the portrait placeholder blocks in `index.html`.
3. Add your resume PDF to `assets/` and update the "Download full resume" link.
4. Adjust colors and typography in `styles.css` (see the `:root` variables at the top).

## Deployment

This repository is structured for GitHub Pages. Once the desired branch is published as the Pages source, the site can be served directly from the repository.
