# First Light

Goru Sanjay’s portfolio opens with a 45-second film. The chapter strip lets visitors jump between the opening view of Earth, first light, first steps, school, college, B.Tech, electronics and M.Tech. The end title leads to selected projects. Projects and the résumé are also accessible from the cover.

The scenes are original illustrations of a life story. The character, home, schools and campus views are imagined. The education entries follow the [public profile](https://github.com/GS-Professional). The M.Tech completion date is an estimate.

## Preview

Serve the root over HTTP using `python3 -m http.server 8000`, then open <http://localhost:8000>. The files can be served directly from GitHub Pages. No build or third-party CDN is required.

## Navigation

- Use Play my story for continuous playback. Sound starts only after a user gesture.
- Hover over a chapter for a preview or swipe through the thumbnail strip on a phone.
- During playback, use Space to pause or resume, the arrow keys to seek five seconds, M for sound, C for chapters, F for fullscreen where supported, and Escape to return.
- The film has an instrumental score and no spoken dialogue. A text synopsis is available to assistive technology. Reduced-motion settings disable the cover animations.

## Updating the portfolio

- Edit `content.js` for the bio, degrees, project descriptions, repository links and skills. The site does not request profile data at runtime.
- Edit `script.js` for chapter names and starting times. Each thumbnail is one row of `assets/moments.webp`.
- The degree titles in the film itself were rendered into the frames. Changing these requires a new video export.
- `media.js` streams multiplexed H.264/AAC using Media Source Extensions and falls back to a single local Blob. The movie is requested only when playback is selected. Keep the initialization file and all 29 media fragments together. Concatenating `assets/reel/init.mp4` followed by `assets/reel/*.m4s` in lexicographic order recovers the web cut.
- The local DM Sans and Cormorant Garamond fonts are distributed with their SIL Open Font Licenses in `assets/`.
