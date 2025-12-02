# Deploy with Vercel + Render - Complete Guide

This guide will walk you through deploying your Real-Time Rooms app using **Vercel** for the frontend and **Render** for the backend.

---

## 📋 Prerequisites

- GitHub account
- Code pushed to a GitHub repository
- 15 minutes of your time

---

## Step 1: Prepare Your Code for GitHub (2 minutes)

### 1.1 Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Ready to deploy"
```

### 1.2 Push to GitHub

1. Create a new repository on GitHub (name it `realtime-rooms` or anything you like)
2. Copy the repository URL
3. Run these commands:

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/realtime-rooms.git
git push -u origin main
```

**✅ Done!** Your code is now on GitHub.

---

## Step 2: Deploy Backend to Render (5 minutes)

### 2.1 Sign Up for Render

1. Go to [render.com](https://render.com)
2. Click **"Get Started for Free"**
3. Sign up with your GitHub account (recommended for easy setup)

### 2.2 Create Web Service

1. In Render dashboard, click **"New +"** button (top right)
2. Select **"Web Service"**
3. Connect your GitHub account if not already connected
4. Select your repository (`realtime-rooms`)
5. Click **"Connect"**

### 2.3 Configure Backend Service

Fill in the following settings:

- **Name**: `realtime-rooms-server` (or any name you prefer)
- **Environment**: Select **"Node"**
- **Region**: Choose closest to you (e.g., `Oregon (US West)`)
- **Branch**: `main` (or your default branch)
- **Root Directory**: `server` ⚠️ **Important!**
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Plan**: Select **"Free"**

### 2.4 Add Environment Variables

Scroll down to **"Environment Variables"** section and click **"Add Environment Variable"**:

Add these variables:

1. **First Variable**:
   - **Key**: `NODE_ENV`
   - **Value**: `production`
   - Click **"Save Changes"**

2. **Second Variable**:
   - **Key**: `CLIENT_URL`
   - **Value**: `https://your-app.vercel.app` 
   - ⚠️ **Note**: We'll update this after deploying frontend. For now, you can use a placeholder like `https://placeholder.vercel.app`

3. **Third Variable** (optional):
   - **Key**: `PORT`
   - **Value**: `10000`
   - Render automatically assigns a port, but setting this ensures consistency

### 2.5 Deploy

1. Scroll to the bottom
2. Click **"Create Web Service"**
3. **Wait for deployment** (5-10 minutes)
   - You'll see build logs in real-time
   - First deployment takes longer

### 2.6 Get Your Backend URL

1. Once deployment is complete, you'll see a URL like:
   - `https://realtime-rooms-server.onrender.com`
2. **Copy this URL** - you'll need it for the frontend!

**✅ Backend is deployed!**

---

## Step 3: Deploy Frontend to Vercel (5 minutes)

### 3.1 Sign Up for Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"Sign Up"**
3. Sign up with your GitHub account (recommended)

### 3.2 Import Project

1. In Vercel dashboard, click **"Add New..."** button
2. Select **"Project"**
3. Click **"Import"** next to your GitHub repository
4. Select your repository (`realtime-rooms`)

### 3.3 Configure Frontend

Vercel will auto-detect Vite, but verify these settings:

1. **Framework Preset**: Should show **"Vite"** (auto-detected)
2. **Root Directory**: Click **"Edit"** and change to: `client` ⚠️ **Important!**
3. **Build Command**: `npm run build` (auto-detected)
4. **Output Directory**: `dist` (auto-detected)
5. **Install Command**: `npm install` (auto-detected)

### 3.4 Add Environment Variable

1. Scroll down to **"Environment Variables"** section
2. Click **"Add"** or the **"+"** button
3. Add this variable:
   - **Key**: `VITE_API_URL`
   - **Value**: Your Render backend URL from Step 2.6
     - Example: `https://realtime-rooms-server.onrender.com`
   - **Environment**: Select all (Production, Preview, Development)
4. Click **"Save"**

### 3.5 Deploy

1. Scroll to the bottom
2. Click **"Deploy"**
3. **Wait for deployment** (2-3 minutes)
   - You'll see build progress
   - Vercel is usually faster than Render

### 3.6 Get Your Frontend URL

1. Once deployment completes, you'll see:
   - **Production URL**: `https://realtime-rooms.vercel.app` (or similar)
2. **Copy this URL** - this is your live app!

**✅ Frontend is deployed!**

---

## Step 4: Update Backend CORS (2 minutes)

Now we need to tell the backend to accept requests from your Vercel frontend.

### 4.1 Update Render Environment Variable

1. Go back to **Render dashboard**
2. Click on your backend service (`realtime-rooms-server`)
3. Go to **"Environment"** tab (left sidebar)
4. Find the `CLIENT_URL` variable
5. Click the **pencil icon** (edit)
6. Update the value to your **Vercel URL** from Step 3.6
   - Example: `https://realtime-rooms.vercel.app`
7. Click **"Save Changes"**

### 4.2 Wait for Redeploy

- Render will automatically redeploy (takes 2-3 minutes)
- You'll see "New deploy in progress" notification

**✅ CORS is now configured!**

---

## Step 5: Test Your App! (1 minute)

1. Visit your **Vercel URL** (from Step 3.6)
2. You should see the homepage
3. **Test creating a room**:
   - Click "Create Room"
   - Enter a room name
   - Select public or private
   - Click "Create"
4. **Test messaging**:
   - Type a message
   - Press Enter or click "Send"
5. **Test file upload**:
   - Click the 📎 icon
   - Upload an image or file
   - Verify it appears in chat

**🎉 Your app is live and working!**

---

## Step 6: Keep Render Awake (Important!)

⚠️ **Render Free Tier Limitation**: Your backend will "spin down" after 15 minutes of inactivity. The first request after spin-down takes ~30 seconds.

### Solution: Use UptimeRobot (Free)

1. Go to [uptimerobot.com](https://uptimerobot.com)
2. Sign up (free forever)
3. Click **"Add New Monitor"**
4. Configure:
   - **Monitor Type**: HTTP(s)
   - **Friendly Name**: `Realtime Rooms Backend`
   - **URL**: Your Render backend URL
   - **Monitoring Interval**: 5 minutes
5. Click **"Create Monitor"**

**✅ Your backend will now stay awake 24/7!**

---

## 🔧 Troubleshooting

### Issue: WebSocket Connection Fails

**Symptoms**: Messages don't send, connection errors in console

**Solutions**:
1. ✅ Verify `CLIENT_URL` in Render matches your Vercel URL exactly
2. ✅ Ensure both URLs use `https://` (not `http://`)
3. ✅ No trailing slashes in URLs
4. ✅ Wait for Render to finish redeploying after updating env vars

### Issue: CORS Errors

**Symptoms**: Browser console shows CORS errors

**Solutions**:
1. ✅ Check `CLIENT_URL` in Render includes `https://`
2. ✅ Verify no trailing slash: `https://your-app.vercel.app` (not `https://your-app.vercel.app/`)
3. ✅ Redeploy Render service after changing env vars
4. ✅ Clear browser cache and hard refresh (Ctrl+Shift+R)

### Issue: Environment Variables Not Working

**Frontend (Vercel)**:
- ✅ Must start with `VITE_` prefix
- ✅ Rebuild after adding variables (Vercel does this automatically)
- ✅ Check in Vercel dashboard → Settings → Environment Variables

**Backend (Render)**:
- ✅ No prefix needed
- ✅ Redeploy after adding variables
- ✅ Check in Render dashboard → Environment tab

### Issue: File Uploads Not Working

**Solutions**:
1. ✅ Check Render logs for errors
2. ✅ Verify file size is under 50MB
3. ✅ Check file type is allowed (images, videos, PDFs)
4. ✅ Ensure `/uploads` directory exists (created automatically)

### Issue: "Room does not exist" Error

**Solutions**:
1. ✅ Backend might be spinning down - wait 30 seconds and try again
2. ✅ Check Render service is running (green status)
3. ✅ Verify backend URL is correct in frontend env vars

---

## 📊 Environment Variables Summary

### Backend (Render):
```
NODE_ENV=production
CLIENT_URL=https://your-app.vercel.app
PORT=10000
```

### Frontend (Vercel):
```
VITE_API_URL=https://your-render-backend.onrender.com
```

---

## 🎯 Quick Reference URLs

After deployment, you'll have:

- **Frontend URL**: `https://your-app.vercel.app` (Vercel)
- **Backend URL**: `https://your-backend.onrender.com` (Render)

---

## ✅ Deployment Checklist

Before considering deployment complete:

- [ ] Code pushed to GitHub
- [ ] Backend deployed on Render
- [ ] Frontend deployed on Vercel
- [ ] `VITE_API_URL` set in Vercel
- [ ] `CLIENT_URL` set in Render (matches Vercel URL)
- [ ] Tested creating a room
- [ ] Tested sending messages
- [ ] Tested file uploads
- [ ] UptimeRobot monitor set up (optional but recommended)

---

## 🚀 Next Steps (Optional)

### Add Custom Domain

**Vercel**:
1. Go to project → Settings → Domains
2. Add your domain (free)
3. Follow DNS instructions

**Render**:
1. Go to service → Settings → Custom Domains
2. Add your domain (free)
3. Update DNS records

### Monitor Your App

- **Vercel Analytics**: Built-in (free tier available)
- **Error Tracking**: Sentry (free tier)
- **Uptime Monitoring**: UptimeRobot (free)

---

## 💡 Tips

1. **Render Spin-down**: First request after 15 min inactivity takes ~30 seconds. UptimeRobot solves this.

2. **Environment Variables**: Always redeploy after changing env vars (both services do this automatically).

3. **Logs**: Check Render logs if something isn't working - they're very helpful!

4. **Testing**: Test in incognito mode to avoid cache issues.

5. **Updates**: Push to GitHub → Both services auto-deploy (if auto-deploy is enabled).

---

## 🎉 Congratulations!

Your Real-Time Rooms app is now live and accessible worldwide!

**Share your Vercel URL with friends and start chatting!** 🚀

---

## 📞 Need Help?

1. Check **Render logs** (service → Logs tab)
2. Check **Vercel deployment logs** (project → Deployments → click deployment)
3. Check **browser console** for frontend errors
4. Verify all environment variables are set correctly
5. Test API endpoint directly: `https://your-backend.onrender.com/api/rooms`

Happy deploying! 🎊

