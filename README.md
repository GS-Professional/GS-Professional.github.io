# Eclipse · Goru Sanjay

A five-chapter portfolio that visitors can watch as a short interactive film or explore at their own pace. The opening uses separate cinematic artwork for wide and portrait screens. A Three.js camera moves past a globe, four project sculptures, a particle disk and a distant horizon.

## Preview

Run `python3 -m http.server 8000` from the repository root, then open [localhost](http://localhost:8000). The site uses browser ES modules, so serve it over HTTP instead of opening the repository's index file directly. It works as a static site from the root of a GitHub Pages branch. No dependency installation, build or external API is needed.

## Controls

- Play film starts the 77-second sequence. The footer button pauses or resumes it. The score starts muted and can be switched on separately.
- Scroll, use the left and right keys, choose a chapter from the index or pick a timeline segment. Manual navigation interrupts playback.
- The project controls select individual works. When those controls have focus, the left and right keys change projects.
- Chapters includes a reduced motion switch. The site respects the system preference by default.
- Résumé opens a short view with browser printing and PDF saving. Escape closes either dialog.

## Updating the site

The public profile, education, tools, projects and GitHub links are in `content.js`. The résumé uses those same entries. Edit only with trusted content, as the page renders these fields as HTML. The name in the opening title and page metadata is in `index.html`. Timing, navigation and the synthesized score live in `script.js`. Each project is paired by index with a sculpture in `sculpture.js`. Add new geometry there when adding a fifth project.

## Sources and credits

- [Public profile](https://github.com/GS-Professional/GS-Professional) and [AI Code Reviewer](https://github.com/GS-Professional/AI-CodeReviewer) for biographical and project information.
- [Three.js r169](https://github.com/mrdoob/three.js/tree/r169), distributed locally under its [MIT license](vendor/THREE-LICENSE.txt). Three.js supplies geometry, scene transforms and perspective projection. A custom Canvas 2D renderer draws the points and paths without requiring WebGL.
- [Natural Earth 1:110m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), public domain. The globe uses sampled land coordinates in tenths of a degree. The route is illustrative.
- Local subsets of [Cormorant Garamond](assets/OFL-display.txt) and [DM Sans](assets/OFL.txt) under the SIL Open Font License.
- The eclipse and nebula backgrounds are AI-generated artwork for this portfolio. The foreground particles, geometry and sound are generated at runtime.
