# Spendly – setup and updating

All data stays on your device (browser storage). Nothing is uploaded anywhere.

## First-time setup
1. Host the folder (HTTPS needed): GitHub Pages, Netlify (with a free account) or Vercel.
2. Open the link on each device and install it:
   - iPhone: Safari → Share → Add to Home Screen
   - Xiaomi: Chrome → ⋮ → Install app
   - Windows: Edge/Chrome → install icon in the address bar
3. Use the installed app from then on.

## Updating without losing data
Your data is stored per website address, so the rule is: never change the address.
1. Settings → Backup & transfer → Export backup (safety net).
2. Edit the code and raise VERSION in sw.js (v4 → v5).
3. Redeploy to the SAME site.
4. On each device, open the app while online, close it fully, open it again.

## Moving data between devices
Export backup on one device, import on the other. Importing merges and never wipes.
