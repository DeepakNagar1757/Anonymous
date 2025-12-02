# Quick Deployment Guide - 5 Minutes

## Fastest Way to Deploy (Railway + Vercel)

### Step 1: Push to GitHub (2 min)

```bash
git init
git add .
git commit -m "Ready to deploy"
git branch -M main
# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/realtime-rooms.git
git push -u origin main
```

### Step 2: Deploy Backend to Railway (2 min)

1. Go to [railway.app](https://railway.app) → Sign up with GitHub
2. "New Project" → "Deploy from GitHub repo"
3. Select your repo
4. Click the service → "Settings" → "Root Directory" → Set to `server`
5. Add Environment Variable:
   - Key: `CLIENT_URL` 
   - Value: `https://your-app.vercel.app` (update after step 3)
6. Copy the Railway URL (e.g., `https://your-app.up.railway.app`)

### Step 3: Deploy Frontend to Vercel (1 min)

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. "Add New Project" → Import your repo
3. Settings:
   - **Root Directory**: `client`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variable:
   - Key: `VITE_API_URL`
   - Value: Your Railway URL from Step 2
5. Click "Deploy"
6. Copy your Vercel URL

### Step 4: Update Backend CORS (30 sec)

1. Go back to Railway
2. Update `CLIENT_URL` environment variable to your Vercel URL
3. Railway auto-redeploys

### Step 5: Update Frontend (30 sec)

1. Go to Vercel dashboard
2. Update `VITE_API_URL` if needed (should already be set)
3. Redeploy if necessary

### Done! 🎉

Your app is live at your Vercel URL!

---

## Alternative: Render (Completely Free)

### Backend on Render:

1. [render.com](https://render.com) → Sign up
2. "New +" → "Web Service"
3. Connect GitHub repo
4. Settings:
   - **Name**: `realtime-rooms-server`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
5. Environment Variables:
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = (your Vercel URL)
6. Deploy

**Note**: Render free tier spins down after 15 min. Use [UptimeRobot](https://uptimerobot.com) to keep it awake (free).

---

## Troubleshooting

**WebSocket not working?**
- Both URLs must use HTTPS
- Check `CLIENT_URL` matches frontend URL exactly
- No trailing slashes

**CORS errors?**
- Verify environment variables are set
- Redeploy after changing env vars

**File uploads fail?**
- Check Render/Railway logs
- Verify `/uploads` directory exists
- Check file size limits (50MB max)

---

## Keep Render Awake (Free)

1. Sign up at [uptimerobot.com](https://uptimerobot.com)
2. Add monitor:
   - Type: HTTP(s)
   - URL: Your Render backend URL
   - Interval: 5 minutes
3. Free forever, keeps your app awake!

---

That's it! Your app is live and free! 🚀

