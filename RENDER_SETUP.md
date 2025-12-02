# Render Backend Setup - Quick Reference

## Render Configuration for Backend

When creating your Web Service on Render, use these exact settings:

### Basic Settings:
- **Name**: `realtime-rooms-server`
- **Environment**: `Node`
- **Region**: Choose closest to you
- **Branch**: `main`
- **Root Directory**: `server` ⚠️ **CRITICAL**
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Plan**: `Free`

### Environment Variables:
Add these in the "Environment Variables" section:

```
NODE_ENV=production
CLIENT_URL=https://your-vercel-app.vercel.app
PORT=10000
```

**Note**: Update `CLIENT_URL` after deploying frontend to Vercel.

### After First Deploy:
1. Copy your Render URL (e.g., `https://realtime-rooms-server.onrender.com`)
2. Use this URL as `VITE_API_URL` in Vercel
3. Update `CLIENT_URL` in Render with your Vercel URL
4. Render will auto-redeploy

### Important Notes:
- ⚠️ Render free tier spins down after 15 min inactivity
- First request after spin-down takes ~30 seconds
- Use UptimeRobot to keep it awake (free)
- Check logs if something isn't working

### Render URL Format:
Your backend will be available at:
`https://[service-name].onrender.com`

Example: `https://realtime-rooms-server.onrender.com`

