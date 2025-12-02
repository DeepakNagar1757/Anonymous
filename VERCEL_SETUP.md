# Vercel Frontend Setup - Quick Reference

## Vercel Configuration for Frontend

When importing your project to Vercel, use these settings:

### Project Settings:
- **Framework Preset**: `Vite` (auto-detected)
- **Root Directory**: `client` ⚠️ **CRITICAL** - Click "Edit" to change
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `dist` (auto-detected)
- **Install Command**: `npm install` (auto-detected)

### Environment Variables:
Add this in "Environment Variables" section:

```
VITE_API_URL=https://your-render-backend.onrender.com
```

**Important**: 
- Must start with `VITE_` prefix
- Use your Render backend URL (from Render setup)
- Select all environments (Production, Preview, Development)

### After Deploy:
1. Copy your Vercel URL (e.g., `https://realtime-rooms.vercel.app`)
2. Update `CLIENT_URL` in Render with this URL
3. Render will auto-redeploy

### Vercel URL Format:
Your frontend will be available at:
`https://[project-name].vercel.app`

Example: `https://realtime-rooms.vercel.app`

### Auto-Deploy:
- Vercel automatically deploys on every push to `main` branch
- You can disable this in project settings if needed

### Custom Domain:
- Go to Settings → Domains
- Add your custom domain (free)
- Follow DNS instructions

