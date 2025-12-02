# Quick Netlify Deployment Guide

## 🚀 Quick Start

### Prerequisites
- GitHub/GitLab/Bitbucket account
- Netlify account (free at [netlify.com](https://netlify.com))

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### Step 2: Deploy to Netlify

1. **Go to [app.netlify.com](https://app.netlify.com)**
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect your GitHub repository
4. Netlify will auto-detect settings from `netlify.toml`:
   - Build command: `npm run build:netlify`
   - Publish directory: `netlify-dist`
5. Click **"Deploy site"**

### Step 3: Deploy WebSocket Server (Required!)

Since Netlify doesn't support WebSockets, deploy the server separately:

#### Option A: Railway (Easiest - Free Tier)

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click **"New Project"** → **"Deploy from GitHub repo"**
4. Select your repository
5. Railway auto-detects Node.js
6. In Settings → Deploy:
   - **Start Command:** `node dist/server.js`
7. Railway gives you a URL like: `https://your-app.railway.app`
8. Copy this URL

#### Option B: Render

1. Go to [render.com](https://render.com)
2. Sign up
3. Click **"New"** → **"Web Service"**
4. Connect repository
5. Settings:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node dist/server.js`
6. Deploy and copy the URL

### Step 4: Connect Frontend to Backend

1. **In Netlify Dashboard:**
   - Go to your site → **Site settings** → **Environment variables**
   - Click **"Add variable"**
   - **Key:** `WS_SERVER_URL`
   - **Value:** `wss://your-app.railway.app` (or your Render URL)
   - Click **"Save"**

2. **Redeploy:**
   - Go to **Deploys** tab
   - Click **"Trigger deploy"** → **"Clear cache and deploy site"**

### Step 5: Update HTML (Alternative)

If environment variables don't work, edit `public/index.html`:

Find this line (around line 697):
```javascript
const WS_SERVER_URL = window.WS_SERVER_URL || ...
```

Replace with:
```javascript
const WS_SERVER_URL = 'wss://your-app.railway.app';
```

Then commit and push - Netlify will auto-deploy.

---

## ✅ Verify Deployment

1. Visit your Netlify site URL
2. Open browser DevTools (F12) → Console
3. You should see WebSocket connection messages
4. Click **"Start Simulation"** button
5. Watch the dashboard update in real-time!

---

## 🔧 Troubleshooting

### "WebSocket connection failed"
- ✅ Check that WebSocket server is deployed and running
- ✅ Verify `WS_SERVER_URL` uses `wss://` (not `ws://`) for HTTPS
- ✅ Check browser console for CORS errors
- ✅ Test WebSocket server directly: `wscat -c wss://your-app.railway.app`

### "Build failed"
- ✅ Ensure Node.js version is 18+ (set in Netlify: Site settings → Build & deploy → Environment)
- ✅ Check that `scripts/copy-public.js` exists
- ✅ Verify `package.json` has `build:netlify` script

### "404 on Netlify"
- ✅ Check `netlify.toml` redirect rules
- ✅ Verify `netlify-dist` folder contains `index.html`

---

## 📝 Environment Variables Reference

### Netlify (Frontend)
- `WS_SERVER_URL` - Your WebSocket server URL (e.g., `wss://app.railway.app`)

### Railway/Render (Backend)
- `PORT` - Server port (auto-set by platform)
- `NODE_ENV` - Set to `production`

---

## 🎯 One-Command Deploy (After Setup)

Once configured, future deployments are automatic:
- **Frontend:** Push to GitHub → Netlify auto-deploys
- **Backend:** Push to GitHub → Railway/Render auto-deploys

---

## 💡 Alternative: Single Platform Deployment

If you want everything on one platform (not Netlify), consider:

- **Railway** - Full stack deployment ✅
- **Render** - Full stack deployment ✅  
- **Fly.io** - Full stack deployment ✅

These platforms support both static sites AND WebSocket servers!

---

## Need Help?

Check the full deployment guide: `DEPLOYMENT.md`

