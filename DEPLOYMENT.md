# Deployment Guide for MAS Health Monitor

This guide explains how to deploy the Multi-Agent Health Monitoring System to Netlify and other platforms.

## ⚠️ Important: WebSocket Limitation

**Netlify does not support WebSocket servers.** The current application uses WebSockets for real-time communication between the frontend and backend.

You have **two deployment options**:

---

## Option 1: Hybrid Deployment (Recommended)

Deploy the **frontend to Netlify** and the **WebSocket server to a platform that supports it**.

### Step 1: Deploy Frontend to Netlify

1. **Push your code to GitHub/GitLab/Bitbucket**

2. **Connect to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Sign up/login
   - Click "Add new site" → "Import an existing project"
   - Connect your repository

3. **Configure Build Settings:**
   - **Build command:** `npm run build:netlify`
   - **Publish directory:** `netlify-dist`
   - Netlify will automatically detect `netlify.toml` if present

4. **Set Environment Variable:**
   - Go to Site settings → Environment variables
   - Add: `WS_SERVER_URL` = `wss://your-websocket-server.com`
   - (You'll set this after deploying the WebSocket server)

5. **Deploy:**
   - Click "Deploy site"
   - Wait for build to complete

### Step 2: Deploy WebSocket Server

Deploy `src/server.ts` to a platform that supports WebSockets:

#### Option A: Railway (Recommended - Easy & Free Tier Available)

1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Railway will auto-detect Node.js
6. Set start command: `node dist/server.js`
7. Add environment variable: `PORT` (Railway sets this automatically)
8. Deploy!

**Railway will give you a URL like:** `https://your-app.railway.app`

Update your WebSocket URL to: `wss://your-app.railway.app`

#### Option B: Render

1. Go to [render.com](https://render.com)
2. Sign up
3. Click "New" → "Web Service"
4. Connect your repository
5. Settings:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `node dist/server.js`
   - **Environment:** Node
6. Deploy!

#### Option C: Fly.io

1. Install Fly CLI: `npm install -g @fly/cli`
2. Run: `fly launch`
3. Follow prompts
4. Deploy: `fly deploy`

#### Option D: Heroku

1. Install Heroku CLI
2. Run: `heroku create your-app-name`
3. Deploy: `git push heroku main`
4. Set buildpack: `heroku buildpacks:set heroku/nodejs`

### Step 3: Update Frontend WebSocket URL

After deploying the WebSocket server:

1. Get your WebSocket server URL (e.g., `wss://your-app.railway.app`)
2. In Netlify dashboard:
   - Go to Site settings → Environment variables
   - Update `WS_SERVER_URL` to your WebSocket server URL
   - Redeploy the site

Or update `public/index.html` directly:

```javascript
const wsUrl = 'wss://your-websocket-server.com';
```

---

## Option 2: Client-Side Only (No Backend Required)

If you want a simpler deployment without a separate WebSocket server, you can run the simulation entirely in the browser.

### Create Client-Side Version

1. **Create a new HTML file** that includes all the agent logic in JavaScript
2. **Run simulation in browser** using Web Workers or async functions
3. **No WebSocket needed** - everything runs client-side

**Pros:**
- ✅ Simple deployment (just static files)
- ✅ No server costs
- ✅ Works on Netlify, Vercel, GitHub Pages, etc.

**Cons:**
- ❌ No real-time multi-user support
- ❌ All processing happens in browser
- ❌ Limited scalability

Would you like me to create a client-side version?

---

## Quick Deploy Commands

### For Netlify (Frontend Only)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build for Netlify
npm run build:netlify

# Deploy
netlify deploy --prod
```

### For Railway (WebSocket Server)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Deploy
railway up
```

---

## Environment Variables

### Frontend (Netlify)
- `WS_SERVER_URL` - WebSocket server URL (e.g., `wss://your-app.railway.app`)

### Backend (WebSocket Server)
- `PORT` - Server port (usually set automatically by platform)
- `NODE_ENV` - Environment (production/development)

---

## Testing Deployment

1. **Test Frontend:**
   - Visit your Netlify URL
   - Check browser console for WebSocket connection

2. **Test WebSocket Server:**
   - Visit `https://your-websocket-server.com` (should show connection info or 404)
   - Test WebSocket connection using browser DevTools:
     ```javascript
     const ws = new WebSocket('wss://your-websocket-server.com');
     ws.onopen = () => console.log('Connected!');
     ```

---

## Troubleshooting

### WebSocket Connection Failed
- ✅ Check CORS settings on WebSocket server
- ✅ Ensure WebSocket URL uses `wss://` (secure) for HTTPS sites
- ✅ Verify environment variable `WS_SERVER_URL` is set correctly
- ✅ Check browser console for errors

### Build Fails on Netlify
- ✅ Ensure `netlify.toml` is in root directory
- ✅ Check build command: `npm run build:netlify`
- ✅ Verify `scripts/copy-public.js` exists

### Server Won't Start
- ✅ Check Node.js version (requires v18+)
- ✅ Verify all dependencies are in `package.json`
- ✅ Check server logs for errors

---

## Alternative: Deploy Everything to One Platform

If you want everything on one platform (not Netlify), consider:

- **Vercel** - Supports serverless functions (but not WebSockets)
- **Railway** - Full Node.js support with WebSockets ✅
- **Render** - Full Node.js support with WebSockets ✅
- **Fly.io** - Full Node.js support with WebSockets ✅
- **DigitalOcean App Platform** - Full Node.js support ✅

---

## Need Help?

If you encounter issues:
1. Check the platform's documentation
2. Review server logs
3. Test WebSocket connection manually
4. Verify environment variables are set correctly

