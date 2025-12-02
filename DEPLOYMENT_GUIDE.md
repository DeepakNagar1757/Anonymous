# Step-by-Step Guide: Deploy Real-Time Rooms App for Free

This guide will help you deploy your real-time chat rooms application using free hosting services.

## Overview

We'll use:
- **Frontend**: Vercel (free, excellent for React apps)
- **Backend**: Render (free tier with WebSocket support)
- **File Storage**: Render's local storage (temporary) or Cloudinary (free tier)

---

## Option 1: Vercel + Render (Recommended)

### Part 1: Deploy Backend to Render

#### Step 1: Prepare Backend for Deployment

1. **Create a `render.yaml` file** in the `server` directory:

```yaml
services:
  - type: web
    name: realtime-rooms-server
    env: node
    buildCommand: npm install
    startCommand: node server.js
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
      - key: CLIENT_URL
        value: https://your-app-name.vercel.app
```

2. **Update server.js** to handle production environment:

The server already handles environment variables, but let's make sure CORS is properly configured.

#### Step 2: Push Code to GitHub

1. Create a new repository on GitHub
2. Initialize git in your project:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/realtime-rooms.git
git push -u origin main
```

#### Step 3: Deploy to Render

1. Go to [Render.com](https://render.com) and sign up (free)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `realtime-rooms-server`
   - **Environment**: `Node`
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && node server.js`
   - **Plan**: Free
5. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `PORT` = `10000` (Render assigns this automatically, but set it)
   - `CLIENT_URL` = (we'll update this after deploying frontend)
6. Click "Create Web Service"
7. Wait for deployment (5-10 minutes)
8. **Copy your Render URL** (e.g., `https://realtime-rooms-server.onrender.com`)

**Important**: Render free tier spins down after 15 minutes of inactivity. First request after spin-down takes ~30 seconds.

---

### Part 2: Deploy Frontend to Vercel

#### Step 1: Prepare Frontend

1. **Create `vercel.json`** in the root directory:

```json
{
  "buildCommand": "cd client && npm install && npm run build",
  "outputDirectory": "client/dist",
  "devCommand": "cd client && npm run dev",
  "installCommand": "cd client && npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-render-url.onrender.com/api/$1"
    },
    {
      "source": "/uploads/(.*)",
      "destination": "https://your-render-url.onrender.com/uploads/$1"
    }
  ]
}
```

2. **Update `client/vite.config.js`**:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3000',
        changeOrigin: true
      },
      '/uploads': {
        target: process.env.VITE_API_URL || 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
});
```

3. **Create `.env.production`** in `client` directory:

```
VITE_API_URL=https://your-render-url.onrender.com
```

#### Step 2: Deploy to Vercel

1. Go to [Vercel.com](https://vercel.com) and sign up (free)
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Add Environment Variable:
   - `VITE_API_URL` = `https://your-render-url.onrender.com`
6. Click "Deploy"
7. Wait for deployment (2-3 minutes)
8. **Copy your Vercel URL** (e.g., `https://realtime-rooms.vercel.app`)

#### Step 3: Update Backend CORS

1. Go back to Render dashboard
2. Update environment variable:
   - `CLIENT_URL` = `https://your-vercel-url.vercel.app`
3. Redeploy the service

#### Step 4: Update Frontend API URL

1. Go to Vercel dashboard
2. Update environment variable:
   - `VITE_API_URL` = `https://your-render-url.onrender.com`
3. Redeploy

---

## Option 2: Railway (Alternative - Easier Setup)

Railway offers a simpler setup with better free tier limits.

### Deploy Backend to Railway

1. Go to [Railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add service → Select "server" folder
5. Railway auto-detects Node.js
6. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = (update after frontend deploy)
7. Deploy (automatic)
8. Copy your Railway URL

### Deploy Frontend to Vercel

Follow the same steps as Option 1, Part 2, but use your Railway URL instead of Render.

---

## Option 3: All-in-One on Render (Simpler but Limited)

### Deploy Both Frontend and Backend on Render

#### Backend (Same as Option 1)

#### Frontend on Render

1. In Render, create another Web Service
2. Connect same GitHub repo
3. Configure:
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run preview` (or use a static site)
   - **Environment**: `Static Site`
4. Add Environment Variable:
   - `VITE_API_URL` = `https://your-backend-url.onrender.com`

**Note**: Render's static site hosting is free but has limitations.

---

## Post-Deployment Configuration

### 1. Update Socket.io Connection

The frontend already uses `VITE_API_URL` environment variable, so it should work automatically.

### 2. Test the Application

1. Visit your Vercel URL
2. Create a room
3. Test real-time messaging
4. Test file uploads

### 3. Handle Render Spin-down (Free Tier)

Render free tier spins down after 15 minutes. To keep it awake:

**Option A**: Use a free uptime monitor like [UptimeRobot](https://uptimerobot.com)
- Set it to ping your Render URL every 10 minutes

**Option B**: Use a simple cron job (if you have another free service)

---

## Troubleshooting

### Issue: WebSocket Connection Fails

**Solution**: 
- Ensure `CLIENT_URL` in backend matches your frontend URL exactly
- Check that both URLs use HTTPS (required for WebSockets in production)
- Verify CORS settings in `server.js`

### Issue: File Uploads Not Working

**Solution**:
- Check that `/uploads` route is accessible
- Verify file size limits (50MB in code)
- Check Render logs for errors

### Issue: CORS Errors

**Solution**:
- Update `CLIENT_URL` in backend environment variables
- Ensure URL includes protocol (`https://`)
- No trailing slash

### Issue: Environment Variables Not Working

**Solution**:
- Rebuild/redeploy after adding environment variables
- Vite requires `VITE_` prefix for client-side variables
- Check variable names are exact (case-sensitive)

---

## Free Tier Limitations

### Render Free Tier:
- ✅ 750 hours/month (enough for always-on)
- ⚠️ Spins down after 15 min inactivity
- ⚠️ 512MB RAM
- ⚠️ Limited bandwidth

### Vercel Free Tier:
- ✅ Unlimited deployments
- ✅ 100GB bandwidth/month
- ✅ Always-on (no spin-down)
- ✅ Excellent performance

### Railway Free Tier:
- ✅ $5 credit/month
- ✅ Better performance than Render
- ⚠️ Credit-based (not unlimited)

---

## Recommended Setup

**Best for Production**: Vercel (Frontend) + Railway (Backend)
- Better performance
- More reliable
- Easier to manage

**Best for Learning**: Vercel (Frontend) + Render (Backend)
- Completely free
- Good for testing
- Easy setup

---

## Next Steps

1. Set up custom domain (optional, free on Vercel)
2. Add error monitoring (Sentry free tier)
3. Set up uptime monitoring (UptimeRobot free)
4. Configure automatic deployments from GitHub

---

## Quick Reference: Environment Variables

### Backend (Render/Railway):
```
NODE_ENV=production
PORT=10000
CLIENT_URL=https://your-frontend-url.vercel.app
```

### Frontend (Vercel):
```
VITE_API_URL=https://your-backend-url.onrender.com
```

---

## Support

If you encounter issues:
1. Check deployment logs in Render/Vercel dashboard
2. Verify environment variables are set correctly
3. Test API endpoints directly
4. Check browser console for errors

Good luck with your deployment! 🚀

