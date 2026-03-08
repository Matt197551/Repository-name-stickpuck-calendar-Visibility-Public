# STL Stick & Puck Radar

A lightweight GitHub Pages dashboard for Stick & Puck sessions near ZIP 63376.

## What is included
- `index.html`, `styles.css`, `app.js`: static dashboard
- `data/sessions.json`: dashboard feed
- `data/stick_and_puck.ics`: Apple Calendar-friendly calendar feed
- `scraper.py`: starter data builder
- `.github/workflows/update-dashboard.yml`: scheduled refresh hook

## Fastest path
1. Create a GitHub repo.
2. Upload this folder.
3. Enable **GitHub Pages** from the repository root or `/docs` equivalent.
4. Enable **GitHub Actions**.
5. Run the workflow once.
6. Subscribe on iPhone using:
   `https://YOUR-USERNAME.github.io/YOUR-REPO/data/stick_and_puck.ics`

## Apple Calendar subscription on iPhone
Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar

## Important note
The sample data is a starter feed so you can stand the dashboard up immediately.
The intended next step is swapping each rink from sample data to live parsers.

## Suggested parser order
1. St. Peters Rec-Plex monthly hockey PDF
2. Maryville UHC structured Stick & Puck page
3. Wentzville skate schedule page
4. Centene schedule widget

## Local preview
Open `index.html` in a simple static server.

Example:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000`.
