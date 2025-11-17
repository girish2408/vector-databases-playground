# Railway Deployment Guide

This guide will help you deploy the Vector Playground to Railway.

## Prerequisites

1. A Railway account (sign up at https://railway.app)
2. A GitHub account (for connecting your repository)
3. Your API keys (optional, for live embedding data)

## Step-by-Step Deployment

### Step 1: Push to GitHub

1. Initialize git repository (if not already done):
```bash
git init
git add .
git commit -m "Initial commit"
```

2. Create a new repository on GitHub (https://github.com/new)

3. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Railway

1. **Go to Railway Dashboard**
   - Visit https://railway.app
   - Sign in with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Railway Auto-Detection**
   - Railway will automatically detect Next.js
   - It will use the build and start commands from `package.json`

4. **Configure Environment Variables**
   - Go to your project settings
   - Click on "Variables" tab
   - Add the following (optional):
     ```
     OPENAI_API_KEY=your-openai-key-here
     GOOGLE_API_KEY=your-google-key-here
     ```
   - Note: The app works without these keys (uses fallback data)

5. **Deploy**
   - Railway will automatically start building
   - Wait for the build to complete (usually 2-5 minutes)
   - Your app will be live once the build succeeds

### Step 3: Get Your Domain

1. **Generate Domain**
   - Go to your project settings
   - Click on "Generate Domain"
   - Railway will provide a `.railway.app` domain

2. **Custom Domain (Optional)**
   - Click "Custom Domain"
   - Add your domain name
   - Configure DNS as instructed

## Configuration Details

### Build Process

Railway will automatically:
1. Install dependencies (`pnpm install`)
2. Build the Next.js app (`pnpm build`)
3. Start the production server (`pnpm start`)

### Port Configuration

Railway automatically sets the `PORT` environment variable. Next.js will use this automatically.

### Environment Variables

The app uses these environment variables (all optional):

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for live embedding data | No |
| `GOOGLE_API_KEY` | Google API key for Gemini embeddings | No |

**Note:** The app works perfectly without API keys - it will use fallback data from `lib/embeddings.json`.

## Troubleshooting

### Build Fails

1. **Check Build Logs**
   - Go to your Railway project
   - Click on "Deployments"
   - View the build logs

2. **Common Issues:**
   - Missing dependencies: Check `package.json`
   - TypeScript errors: Run `pnpm lint` locally first
   - Build timeout: Increase build timeout in Railway settings

### App Crashes

1. **Check Runtime Logs**
   - View logs in Railway dashboard
   - Look for error messages

2. **Common Issues:**
   - Port binding: Railway handles this automatically
   - Memory issues: Upgrade Railway plan if needed
   - Environment variables: Ensure they're set correctly

### API Keys Not Working

1. **Verify Variables**
   - Check that variables are set in Railway dashboard
   - Ensure no extra spaces or quotes
   - Restart deployment after adding variables

## Railway-Specific Features

### Automatic Deployments

Railway automatically deploys when you push to your main branch.

### Health Checks

Railway monitors your app health automatically.

### Scaling

- Railway automatically scales based on traffic
- Upgrade plan for more resources if needed

## Post-Deployment

### Verify Deployment

1. Visit your Railway domain
2. Test all features:
   - Splitters Playground
   - Search Strategies
   - Embedding Comparison
   - Vector DB Comparison

### Monitor Performance

- Check Railway dashboard for:
  - CPU usage
  - Memory usage
  - Request metrics
  - Error rates

## Cost Estimation

Railway offers:
- **Free Tier**: $5 credit/month
- **Hobby Plan**: $5/month (after free tier)
- **Pro Plan**: $20/month

For this app, the free tier should be sufficient for moderate traffic.

## Additional Resources

- Railway Docs: https://docs.railway.app
- Next.js Deployment: https://nextjs.org/docs/deployment
- Railway Discord: https://discord.gg/railway

## Quick Deploy Checklist

- [ ] Code pushed to GitHub
- [ ] Railway account created
- [ ] Project created on Railway
- [ ] Repository connected
- [ ] Environment variables set (optional)
- [ ] Build successful
- [ ] Domain generated
- [ ] App tested and working

---

**Need Help?** Check Railway logs or open an issue on GitHub.

