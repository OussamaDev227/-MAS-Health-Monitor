# Quick Fix: WebSocket Connection Issue

## ✅ Good News
Your dashboard IS working! The HTML loaded successfully on Netlify.

## ❌ The Problem
The app shows "Disconnected" because:
- Netlify doesn't support WebSocket servers
- The app is trying to connect to `wss://your-netlify-site.netlify.app` (which has no WebSocket server)

## 🔧 Solution: Deploy WebSocket Server

You need to deploy the WebSocket server (`src/server.ts`) to a platform that supports it.

### Option 1: Railway (Easiest - 5 minutes)

1. **Go to [railway.app](https://railway.app)**
2. **Sign up** (free, use GitHub)
3. **Click "New Project"** → **"Deploy from GitHub repo"**
4. **Select your repository**
5. **Railway auto-detects Node.js** - it will:
   - Install dependencies
   - Build the project
6. **Set Start Command:**
   - Click on your service
   - Go to **Settings** → **Deploy**
   - **Start Command:** `node dist/server.js`
7. **Deploy!**
8. **Copy the URL** Railway gives you (e.g., `https://your-app.railway.app`)

### Option 2: Render (Also Easy)

1. **Go to [render.com](https://render.com)**
2. **Sign up** (free)
3. **Click "New"** → **"Web Service"**
4. **Connect your GitHub repo**
5. **Settings:**
   - **Name:** mas-health-monitor
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node dist/server.js`
   - **Environment:** Node
6. **Deploy!**
7. **Copy the URL** (e.g., `https://your-app.onrender.com`)

---

## 🔗 Connect Frontend to Backend

After deploying the WebSocket server, you have 2 options:

### Option A: Update HTML File (Easiest)

1. **Edit `public/index.html`** (around line 692)
2. **Find this line:**
   ```javascript
   const WS_SERVER_URL = window.WS_SERVER_URL || ...
   ```
3. **Replace with your server URL:**
   ```javascript
   const WS_SERVER_URL = 'wss://your-app.railway.app';
   ```
   (Use `wss://` for HTTPS, `ws://` for HTTP)
4. **Rebuild:**
   ```bash
   npm run build:netlify
   ```
5. **Upload `netlify-dist` folder to Netlify again**

### Option B: Use Netlify Environment Variable

1. **In Netlify Dashboard:**
   - Go to **Site settings** → **Environment variables**
   - Click **"Add variable"**
   - **Key:** `WS_SERVER_URL`
   - **Value:** `wss://your-app.railway.app`
   - Click **"Save"**
2. **Update build script** to inject the variable (already done in `scripts/copy-public.js`)
3. **Redeploy** on Netlify

---

## 🧪 Test the Connection

1. **Open your Netlify site**
2. **Open browser DevTools** (F12) → **Console tab**
3. **You should see:**
   - "Connected" status (green dot)
   - No WebSocket errors
4. **Click "Start Simulation"**
5. **Watch the dashboard update!**

---

## 📋 Quick Checklist

- [ ] Deploy WebSocket server to Railway/Render
- [ ] Copy the server URL
- [ ] Update `WS_SERVER_URL` in HTML or Netlify env vars
- [ ] Rebuild: `npm run build:netlify`
- [ ] Upload `netlify-dist` to Netlify
- [ ] Test connection in browser

---

## 🆘 Still Not Working?

### Check Browser Console:
- Open DevTools (F12) → Console
- Look for WebSocket errors
- Common errors:
  - `WebSocket connection failed` → Server not deployed or wrong URL
  - `CORS error` → Server needs CORS headers
  - `404` → Wrong URL or server not running

### Verify Server is Running:
- Visit your server URL in browser (should show connection info or 404)
- Test WebSocket manually:
  ```javascript
  // In browser console:
  const ws = new WebSocket('wss://your-app.railway.app');
  ws.onopen = () => console.log('Connected!');
  ws.onerror = (e) => console.error('Error:', e);
  ```

---

## 💡 Alternative: Client-Side Only Mode

If you don't want to deploy a server, I can create a version that runs entirely in the browser (no WebSocket needed). Would you like that?

