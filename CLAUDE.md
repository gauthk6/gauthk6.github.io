# gauthk6.github.io

Gautham Kishore's personal site: one static page built with Vite. Pushing to `main` deploys it.

- `index.html` holds all content, `src/style.css` the design, `src/main.js` the hero scroll and the three figures.
- Look: warm paper, Newsreader for display and IBM Plex Sans for text, dark still-life photography, gold diamonds as the one accent.
- The hero is two layers with identical geometry; the photo layer is clipped at `--edge`. Any change to the name or nav must be made in both layers, and nav hover/focus states are mirrored with `:has()`.
- Each figure in Work demonstrates the real idea behind that project. No decorative stock imagery there, and no invented papers, numbers or results.
- Write facts plainly. No taglines, "coming soon" sections or unverifiable claims.
- Every figure must work by keyboard, end on a readable final state, and respect reduced motion. Check 360, 768, 1024, 1440 and 1920 wide.
- Search: `index.html` carries JSON-LD (person, papers) that must match the visible page, and `vite.config.js` generates `sitemap.xml`. The deploy notifies IndexNow using the key file in `public/`. When a job, paper or link changes, update the page, the JSON-LD and `public/llms.txt`.
