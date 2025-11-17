# Quick Railway Deployment Guide

## ✅ Pre-Deployment Checklist

- [x] Build passes locally (`pnpm build`)
- [x] All TypeScript errors fixed
- [x] Railway configuration files created
- [x] Environment variables documented

## 🚀 Deployment Steps

### 1. Push to GitHub

```bash
# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Ready for Railway deployment"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

### 2. Deploy on Railway

1. **Sign up/Login**
   - Go to https://railway.app
   - Sign in with GitHub

2. **Create Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository: `vector-intelligence-playground`

3. **Railway Auto-Detection**
   - Railway detects Next.js automatically
   - Uses `pnpm build` and `pnpm start` from package.json
   - Build starts automatically

4. **Wait for Build**
   - Build takes 2-5 minutes
   - Watch build logs in Railway dashboard
   - Build should complete successfully ✅

### 3. Configure Environment Variables (Optional)

1. Go to your project → **Settings** → **Variables**
2. Add variables (if you have API keys):
   ```
   OPENAI_API_KEY=sk-...
   GOOGLE_API_KEY=...
   ```
3. **Note:** App works without these (uses fallback data)

### 4. Get Your Domain

1. Go to **Settings** → **Networking**
2. Click **Generate Domain**
3. Railway provides: `your-app-name.up.railway.app`
4. Your app is live! 🎉

## 📋 What Railway Does Automatically

- ✅ Detects Next.js project
- ✅ Runs `pnpm install`
- ✅ Runs `pnpm build`
- ✅ Runs `pnpm start`
- ✅ Sets PORT environment variable
- ✅ Provides HTTPS domain
- ✅ Auto-deploys on git push

## 🔧 Configuration Files

### `railway.json`
- Configures build and start commands
- Uses pnpm (as specified in package.json)

### `next.config.js`
- Set to `output: 'standalone'` for Railway optimization
- Production-ready configuration

## 🐛 Troubleshooting

### Build Fails
- Check Railway build logs
- Ensure all dependencies are in `package.json`
- Verify TypeScript compiles: `pnpm build` locally

### App Crashes
- Check Railway runtime logs
- Verify environment variables are set correctly
- Check memory limits (upgrade plan if needed)

### Port Issues
- Railway handles PORT automatically
- Next.js reads `process.env.PORT`

## 💰 Cost

- **Free Tier**: $5 credit/month (usually enough for this app)
- **Hobby Plan**: $5/month after free tier
- Monitor usage in Railway dashboard

## 🔄 Auto-Deployments

Railway automatically deploys when you:
- Push to main branch
- Merge pull requests to main

## 📝 Post-Deployment

1. Test all features:
   - ✅ Splitters Playground
   - ✅ Search Strategies
   - ✅ Embedding Comparison
   - ✅ Vector DB Comparison

2. Share your Railway URL!

## 🎯 Quick Commands

```bash
# Test build locally
pnpm build

# Check for errors
pnpm lint

# Run production build locally
pnpm start
```

---

**Need Help?** Check `RAILWAY_DEPLOYMENT.md` for detailed instructions.

