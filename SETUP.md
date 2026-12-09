# Spendly – put it online (GitHub Pages) and install it

All data stays on your device. Nothing is uploaded anywhere.

## 1. Upload to GitHub (laptop, drag and drop)
1. Unzip `spendly.zip`. Open the `spendly` folder so you can see: `index.html`, `manifest.json`, `sw.js`, and the folders `css`, `js`, `icons`.
2. Open your repo on github.com → **Add file → Upload files**.
3. Select EVERYTHING inside the `spendly` folder (Ctrl+A) and drag it all into the page at once, folders included.
4. Wait until every file is listed, then click **Commit changes**.
5. The repo's front page must now show `css`, `js`, `icons` as folders next to `index.html`.

## 2. Turn on GitHub Pages
Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
After about a minute your link appears, like `https://yourname.github.io/spendly/`.

## 3. Check it
Open `…/spendly/css/styles.css` in a browser tab. If you see code, the upload is right. A 404 means the folders are missing.
Press **Ctrl+Shift+R** on the app page for a hard refresh.

## 4. Install
- iPhone: Safari → Share → Add to Home Screen
- Xiaomi / Android: Chrome or Brave → ⋮ → Install app
- Windows: Edge/Chrome → install icon in the address bar

## 5. Updating later (keeps your data)
1. In the app: Settings → Backup & transfer → Export backup.
2. Change the files, and raise `VERSION` in `sw.js` (v7 → v8).
3. Upload the changed files to the SAME repo (Add file → Upload files, same names overwrite).
4. On each device: open the app online, close it fully, open it again.
Never change the link or clear the site's data, because your expenses live under that link.
