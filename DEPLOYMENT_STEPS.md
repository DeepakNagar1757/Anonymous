# 🚀 Step-by-Step: Deploy Your App for FREE

## Quick Overview
- **Frontend**: Vercel (always free, fast)
- **Backend**: Railway or Render (both free)
- **Time**: ~10 minutes total

---

## 📋 Prerequisites
- GitHub account (free)
- Code pushed to GitHub repository

---

## 🎯 Method 1: Railway + Vercel (Recommended - Easiest)

### Step 1: Prepare Your Code (2 minutes)

1. **Initialize Git** (if not done):
```bash
git init
git add .
git commit -m "Ready to deploy"
```

2. **Push to GitHub**:
   - Create a new repository on GitHub
   - Copy the repository URL
   - Run:
```bash
git remote add origin https://github.com/YOUR_USERNAME/realtime-rooms.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy Backend to Railway (3 minutes)

1. **Go to Railway**: [railway.app](https://railway.app)
2. **Sign up** with GitHub (one-click)
3. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
4. **Configure Service**:
   - Railway auto-detects Node.js
   - Click on the service
   - Go to **Settings** tab
   - Set **Root Directory** to: `server`
5. **Add Environment Variables**:
   - Go to **Variables** tab
   - Add:
     - `NODE_ENV` = `production`
     - `CLIENT_URL` = `https://your-app.vercel.app` (we'll update this after frontend deploy)
6. **Get Your URL**:
   - Go to **Settings** → **Domains**
   - Copy the generated URL (e.g., `https://your-app.up.railway.app`)
   - This is your backend URL!

### Step 3: Deploy Frontend to Vercel (3 minutes)

1. **Go to Vercel**: [vercel.com](https://vercel.com)
2. **Sign up** with GitHub (one-click)
3. **Import Project**:
   - Click "Add New..." → "Project"
   - Import your GitHub repository
4. **Configure Project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `client` (click "Edit" and set to `client`)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)
   - **Install Command**: `npm install` (auto-detected)
5. **Add Environment Variable**:
   - Scroll to "Environment Variables"
   - Add:
     - **Key**: `VITE_API_URL`
     - **Value**: Your Railway URL from Step 2 (e.g., `https://your-app.up.railway.app`)
6. **Deploy**:
   - Click "Deploy"
   - Wait 2-3 minutes
   - Copy your Vercel URL (e.g., `https://realtime-rooms.vercel.app`)

### Step 4: Update Backend CORS (1 minute)

1. **Go back to Railway**
2. **Update Environment Variable**:
   - Go to **Variables** tab
   - Update `CLIENT_URL` to your Vercel URL
   - Railway auto-redeploys (wait 1-2 minutes)

### Step 5: Test Your App! (1 minute)

1. Visit your Vercel URL
2. Create a room
3. Test messaging
4. Test file uploads

**🎉 Done! Your app is live!**

---

## 🎯 Method 2: Render + Vercel (100% Free Forever)

### Step 1: Deploy Backend to Render (5 minutes)

1. **Go to Render**: [render.com](https://render.com)
2. **Sign up** (free)
3. **Create Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub account
   - Select your repository
4. **Configure**:
   - **Name**: `realtime-rooms-server`
   - **Environment**: `Node`
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
5. **Environment Variables**:
   - Click "Advanced"
   - Add:
     - `NODE_ENV` = `production`
     - `CLIENT_URL` = (update after frontend deploy)
6. **Create Web Service**
7. **Wait for deployment** (5-10 minutes)
8. **Copy your Render URL** (e.g., `https://realtime-rooms-server.onrender.com`)

### Step 2: Deploy Frontend to Vercel

Follow **Step 3** from Method 1, but use your Render URL instead of Railway URL.

### Step 3: Update Backend CORS

Follow **Step 4** from Method 1, but update Render environment variables instead.

### Step 4: Keep Render Awake (Important!)

Render free tier spins down after 15 minutes of inactivity.

**Solution**: Use UptimeRobot (free):
1. Go to [uptimerobot.com](https://uptimerobot.com)
2. Sign up (free)
3. Add monitor:
   - **Monitor Type**: HTTP(s)
   - **URL**: Your Render backend URL
   - **Monitoring Interval**: 5 minutes
4. This keeps your app awake 24/7 for free!

---

## 🔧 Troubleshooting

### WebSocket Connection Fails

**Check**:
1. Both URLs use HTTPS (required)
2. `CLIENT_URL` in backend matches frontend URL exactly
3. No trailing slashes in URLs
4. CORS is properly configured

**Fix**: Update environment variables and redeploy.

### CORS Errors

**Check**:
1. `CLIENT_URL` includes `https://`
2. No trailing slash
3. Environment variables are saved
4. Service has been redeployed after adding variables

### File Uploads Not Working

**Check**:
1. Backend logs for errors
2. File size (max 50MB)
3. File type is allowed (images, videos, PDFs)
4. `/uploads` directory exists on server

### Environment Variables Not Working

**For Vite (Frontend)**:
- Must start with `VITE_` prefix
- Rebuild after adding variables
- Check in Vercel dashboard → Settings → Environment Variables

**For Backend**:
- No prefix needed
- Redeploy after adding variables
- Check in Railway/Render dashboard

---

## 📊 Free Tier Comparison

| Feature | Railway | Render | Vercel |
|---------|---------|--------|--------|
| **Cost** | $5 credit/month | Free forever | Free forever |
| **Spin-down** | No | Yes (15 min) | No |
| **Performance** | Excellent | Good | Excellent |
| **Setup** | Very Easy | Easy | Very Easy |
| **WebSocket** | ✅ Yes | ✅ Yes | N/A (frontend) |

**Recommendation**: Railway for backend (better performance, no spin-down)

---

## 🎁 Bonus: Custom Domain (Free)

### Vercel Custom Domain:
1. Go to Vercel dashboard
2. Click your project → Settings → Domains
3. Add your domain (free)
4. Follow DNS instructions

### Railway Custom Domain:
1. Go to Railway dashboard
2. Click your service → Settings → Domains
3. Add custom domain (free)
4. Update DNS records

---

## ✅ Checklist

Before going live:
- [ ] Code pushed to GitHub
- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] Environment variables set correctly
- [ ] CORS configured properly
- [ ] Tested creating a room
- [ ] Tested sending messages
- [ ] Tested file uploads
- [ ] UptimeRobot set up (if using Render)

---

## 🆘 Need Help?

1. **Check deployment logs** in Railway/Render/Vercel dashboard
2. **Check browser console** for frontend errors
3. **Verify environment variables** are set correctly
4. **Test API endpoints** directly (e.g., `https://your-backend.com/api/rooms`)

---

## 🎉 You're Done!

Your app is now live and accessible worldwide! Share your Vercel URL with friends and start chatting! 🚀

**Next Steps** (Optional):
- Add a custom domain
- Set up error monitoring (Sentry free tier)
- Add analytics (Google Analytics free)
- Set up CI/CD (automatic deployments)

Happy deploying! 🎊

