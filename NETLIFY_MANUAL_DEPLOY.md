# Netlify Manual Deployment Fix

## ❌ The Problem

You uploaded the `dist/` folder, which contains **compiled TypeScript server code**, not the HTML frontend.

## ✅ The Solution

Upload the `netlify-dist/` folder instead, which contains the HTML file.

---

## Quick Fix Steps

### Option 1: Upload Correct Folder (Fastest)

1. **Delete the current deployment** on Netlify (or create a new site)

2. **Go to your project folder** and run:
   ```bash
   npm run build:netlify
   ```

3. **In Netlify Dashboard:**
   - Go to **Site settings** → **Build & deploy** → **Continuous Deployment**
   - Or use **Manual deploy** → **Deploy folder**
   - **Select the `netlify-dist` folder** (NOT `dist`)
   - Click **Deploy**

4. **Verify:**
   - Your site should now show the dashboard
   - Check that `index.html` is in the root of the deployed files

---

### Option 2: Use Git Deployment (Recommended)

This is better because Netlify will auto-deploy when you push changes:

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Fix Netlify deployment"
   git push
   ```

2. **In Netlify Dashboard:**
   - Go to **Site settings** → **Build & deploy**
   - Under **Build settings**, verify:
     - **Build command:** `npm run build:netlify`
     - **Publish directory:** `netlify-dist`
   - Click **Trigger deploy** → **Clear cache and deploy site**

3. **Netlify will:**
   - Run `npm install`
   - Run `npm run build:netlify` (which creates `netlify-dist`)
   - Deploy the `netlify-dist` folder

---

## Folder Structure Explained

```
Your Project/
├── dist/              ❌ DON'T UPLOAD THIS (server code)
│   ├── server.js
│   ├── agents/
│   └── ...
│
├── public/            ⚠️ Source files (not for direct upload)
│   └── index.html
│
└── netlify-dist/      ✅ UPLOAD THIS (frontend HTML)
    ├── index.html     ← This is what Netlify needs!
    └── _redirects
```

---

## Verify Deployment

After deploying `netlify-dist/`:

1. Visit your Netlify URL
2. You should see the **MAS Health Monitor** dashboard
3. If you see "Page not found", check:
   - Did you upload `netlify-dist` (not `dist`)?
   - Is `index.html` in the root of deployed files?
   - Check Netlify deploy logs for errors

---

## Still Getting 404?

### Check Netlify Deploy Logs:

1. Go to **Deploys** tab in Netlify
2. Click on the latest deploy
3. Check the **Deploy log** for errors

### Common Issues:

1. **Wrong folder uploaded:**
   - ❌ Uploaded `dist/` → No `index.html` → 404
   - ✅ Uploaded `netlify-dist/` → Has `index.html` → Works!

2. **Publish directory wrong:**
   - In Netlify: **Site settings** → **Build & deploy**
   - **Publish directory** should be: `netlify-dist`

3. **Build command missing:**
   - **Build command** should be: `npm run build:netlify`
   - Or just upload `netlify-dist` manually (no build needed)

---

## Quick Test Locally

Before uploading, test that `netlify-dist` works:

```bash
# Build the folder
npm run build:netlify

# Check it exists
ls netlify-dist/

# Should see:
# - index.html
# - _redirects
```

If `index.html` is there, you're good to upload!

---

## Next Steps After Fix

Once the site loads:

1. **Deploy WebSocket Server** (Railway/Render) - see `NETLIFY_DEPLOY.md`
2. **Set Environment Variable** in Netlify:
   - `WS_SERVER_URL` = `wss://your-websocket-server.com`
3. **Redeploy** to connect frontend to backend

---

## Summary

**The Fix:**
- ❌ Don't upload `dist/` folder
- ✅ Upload `netlify-dist/` folder
- ✅ Or use Git deployment with `netlify.toml` config

**The `netlify-dist` folder contains:**
- `index.html` - Your dashboard
- `_redirects` - Netlify routing rules

That's all Netlify needs for the frontend!

