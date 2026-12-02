# Smitha Reddy - Portfolio

Personal website: https://smithasreddy.vercel.app

Plain HTML, one CSS file, one JS file. No framework, no build step.

## Files
- `index.html` - home: intro, education, work, publications and projects (two tabs; "Show all" opens every project), awards, contact. `/projects` redirects to `/#projects`.
- `life/index.html` - "the other side": a collage of posts. "Show me …" picks what to see.
- `content/museum.json` - the posts shown on `/life/` (one list, newest first is sorted by the page)
- `assets/css/site.css` - the stylesheet. Colours are CSS variables at the top; change `--accent` to re-theme.
- `assets/js/floats.js` - the two draggable floating cards and the note form
- `assets/museum/` - photos and covers uploaded for posts
- `.pages.yml` - Pages CMS config (the phone editor)

## Run locally
```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

## Post to the other side from a phone
1. Open https://app.pagescms.org and sign in with GitHub.
2. Open this repo, then **Museum**.
3. Add an item: pick a tag, write the text, add a photo if you want, save.
4. Pages CMS commits to `main`. Vercel deploys in about a minute.

Fields: `tag`, `date`, `size` (auto, s, w, t, l), `title`, `body`, `by`, `image`, `stars`, `code`, `link`, `draft`.

## The note form
The "write me a note" form sends through Web3Forms. Put the access key in `WEB3FORMS_KEY` at the top of the note section in `assets/js/floats.js`. Without a key, the form opens the visitor's mail app instead.

## Images
Photos on `/life/` go through Vercel Image Optimization (`images` in `vercel.json`). The free plan allows 5,000 new images a month. If the quota runs out, the page loads the original file.

## Contact
smithasreddy13@gmail.com
