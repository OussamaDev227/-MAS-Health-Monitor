# Deploy WebSocket Server to Railway (5 Minutes)

## Step 1: Push Code to GitHub

```bash
git add .
git commit -m "Add Railway deployment"
git push
```

## Step 2: Deploy to Railway

1. **Go to [railway.app](https://railway.app)**
2. **Sign up** (use GitHub - it's free)
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your repository**
6. **Railway will:**
   - Auto-detect Node.js
   - Install dependencies
   - Build the project

## Step 3: Configure Start Command

1. **Click on your service** (the box that appeared)
2. **Go to Settings tab**
3. **Scroll to "Deploy" section**
4. **Set "Start Command":**
   ```
   node dist/server.js
   ```
5. **Click "Save"**

## Step 4: Get Your URL

1. **Go to "Settings" tab**
2. **Scroll to "Domains" section**
3. **Click "Generate Domain"** (or use the auto-generated one)
4. **Copy the URL** (e.g., `https://your-app.railway.app`)

## Step 5: Update Frontend

### Quick Method:

```bash
# Replace with your Railway URL
node update-websocket-url.js wss://your-app.railway.app

# Rebuild
npm run build:netlify

# Upload netlify-dist to Netlify
```

### Or Edit Manually:

1. **Edit `public/index.html`** (line ~692)
2. **Change:**
   ```javascript
   const WS_SERVER_URL = window.WS_SERVER_URL || ...
   ```
   **To:**
   ```javascript
   const WS_SERVER_URL = 'wss://your-app.railway.app';
   ```
3. **Run:**
   ```bash
   npm run build:netlify
   ```
4. **Upload `netlify-dist` to Netlify**

## Step 6: Test

1. **Visit your Netlify site**
2. **Check status** - should show "Connected" (green dot)
3. **Click "Start Simulation"**
4. **Watch it work!** 🎉

---

## Troubleshooting

### Server Not Starting?
- Check Railway logs (click on service → "Deployments" → click latest deploy)
- Verify start command: `node dist/server.js`
- Check that `dist/server.js` exists

### Still Disconnected?
- Verify Railway URL is correct
- Use `wss://` (not `ws://`) for HTTPS
- Check browser console for errors
- Test WebSocket manually:
  ```javascript
  const ws = new WebSocket('wss://your-app.railway.app');
  ws.onopen = () => console.log('Connected!');
  ```

### CORS Errors?
- Railway handles CORS automatically
- If issues, check server logs

---

## Railway Free Tier

- ✅ 500 hours/month free
- ✅ $5 credit monthly
- ✅ Perfect for this project!

---

## That's It!

Your setup:
- **Frontend:** Netlify (static HTML)
- **Backend:** Railway (WebSocket server)

Both auto-deploy when you push to GitHub! 🚀

