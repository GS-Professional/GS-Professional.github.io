# Orbital portfolio

An animated portfolio and printable résumé for GitHub Pages. Alex Morgan, the roles, projects and contact information are fictional demo content.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` from the repository root and visit [localhost](http://localhost:8000). All assets are local. No build tools, remote APIs or tracking scripts are required.

## Personalize

- Edit the name, role, availability, location, introduction, bio and email in `index.html`. Update both the visible email and the mailto link, plus the page title, description, logo label and footer.
- Replace the example projects, timeline and skills in `content.js`. The cards, case studies, timeline and print layout share those entries. Use trusted, author-written content because the templates render HTML.
- Update the local time zone and demo résumé label in `script.js`. Check the résumé in print preview after changing the text.
- Replace `assets/favicon.svg` for the header mark and favicon. Theme variables and responsive breakpoints live in `styles.css`.
- The site runs directly from the branch root. Changing a branch does not change the Pages publishing settings.

## Interaction

Drag the sculpture or focus it and use the arrow keys. The previous and next controls morph between three surfaces. Motion starts paused when the operating system requests reduced motion. The renderer also rests offscreen, behind dialogs and in hidden tabs.

Open a project to read its case study. Use Next project to cycle, or Escape to close. The résumé dialog has a print button for saving a PDF with the browser.

## Implementation

`sculpture.js` sweeps a tube along a parametric centerline, computes the light at each vertex and draws triangles with a depth buffer on a 2D canvas. A frame-time check reduces render resolution on slower devices. The project illustrations use inline SVG paths generated in `script.js`.

DM Sans is bundled as two Latin WOFF subsets under the [SIL Open Font License](assets/OFL.txt).
