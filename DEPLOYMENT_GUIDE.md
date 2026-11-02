# 🚀 Vercel Deployment Guide - HAMS Tender System

## Prerequisites
- Vercel account (free): https://vercel.com/signup
- Git installed
- GitHub account (recommended)

---

## 📦 Part 1: Deploy Backend API

### Option A: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy Backend**
   ```bash
   cd server
   vercel
   ```
   - Follow prompts
   - Choose your Vercel account
   - Project name: `hams-tender-api`
   - When asked "Want to override settings?", say **NO**

4. **Set Environment Variables**
   After deployment, go to Vercel dashboard:
   - Select your `hams-tender-api` project
   - Go to Settings → Environment Variables
   - Add these variables:
     ```
     MONGO_URI=mongodb+srv://YOUR_DB_USER:YOUR_DB_PASSWORD@YOUR_CLUSTER/hams_tender_db
     JWT_SECRET=replace-with-a-long-random-secret
     JWT_EXPIRES_IN=7d
     CLIENT_URL=https://your-frontend-url.vercel.app
     NODE_ENV=production
     ```
   - Click "Save"

5. **Redeploy** (to apply env variables)
   ```bash
   vercel --prod
   ```

6. **Your API URL**: `https://hams-tender-api.vercel.app/api`

### Option B: Deploy via GitHub

1. **Push to GitHub**
   ```bash
   cd server
   git init
   git add .
   git commit -m "Initial backend"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com
   - Click "New Project"
   - Import your GitHub repository
   - Select the `server` folder as root directory
   - Add environment variables (same as above)
   - Click "Deploy"

---

## 🎨 Part 2: Deploy Frontend

### Deploy via Vercel CLI

1. **Build Frontend First**
   ```bash
   cd client
   npm run build
   ```

2. **Deploy to Vercel**
   ```bash
   vercel
   ```
   - Project name: `hams-tender-client`
   - When asked "Want to override settings?", say **NO**

3. **Set Environment Variables**
   In Vercel dashboard:
   - Select `hams-tender-client` project
   - Go to Settings → Environment Variables
   - Add:
     ```
     VITE_API_URL=https://hams-tender-api.vercel.app/api
     ```
   - Click "Save"

4. **Redeploy**
   ```bash
   vercel --prod
   ```

5. **Your Frontend URL**: `https://hams-tender-client.vercel.app`

---

## 🔄 Update Backend with Frontend URL

**IMPORTANT**: After deploying frontend, update backend environment:

1. Go to backend project in Vercel dashboard
2. Settings → Environment Variables
3. Update `CLIENT_URL` to your frontend URL:
   ```
   CLIENT_URL=https://hams-tender-client.vercel.app
   ```
4. Redeploy backend:
   ```bash
   cd server
   vercel --prod
   ```

---

## ✅ Verification Steps

1. **Test API Health**
   ```
   https://hams-tender-api.vercel.app/api/health
   ```
   Should return: `{"success":true,"message":"HAMS Tender System API is running."}`

2. **Test Frontend**
   ```
   https://hams-tender-client.vercel.app
   ```
   Should load the login page

3. **Test Login**
   - Try logging in with: `admin@hams.com.np` / `Admin@123`
   - Should successfully authenticate

---

## 🎯 Quick Deploy Commands

**Backend:**
```bash
cd c:\HAMS\hams-tender-system\server
vercel --prod
```

**Frontend:**
```bash
cd c:\HAMS\hams-tender-system\client
npm run build
vercel --prod
```

---

## 🔧 Troubleshooting

### API Returns 500 Error
- Check Vercel logs: `vercel logs`
- Verify MONGO_URI is correct
- Check MongoDB Atlas Network Access allows all IPs (0.0.0.0/0)

### CORS Errors
- Ensure `CLIENT_URL` in backend env matches your frontend URL exactly
- No trailing slash in URLs

### Frontend Can't Connect to API
- Check `VITE_API_URL` is correct in frontend env
- Verify API health endpoint works

### Build Fails
- Run `npm install` in both client and server
- Check Node.js version compatibility

---

## 📊 Post-Deployment

1. **Seed Production Database** (Only once!)
   ```bash
   cd server
   node seed/index.js
   ```

2. **Custom Domain** (Optional)
   - In Vercel dashboard → Settings → Domains
   - Add your custom domain
   - Update DNS records as instructed

3. **Security**
   - Change JWT_SECRET to a new secure value
   - Update admin password after first login
   - In MongoDB Atlas, restrict IP access to Vercel IPs

---

## 🎉 You're Live!

Your HAMS Tender System is now deployed and accessible worldwide!

**Production URLs:**
- Frontend: `https://hams-tender-client.vercel.app`
- Backend API: `https://hams-tender-api.vercel.app/api`

**Login Credentials:**
- Admin: `admin@hams.com.np` / `Admin@123`
- Vendor: `abc.medical@gmail.com` / `Vendor@123`

---

## 📝 Notes

- Free Vercel tier includes:
  - Unlimited deployments
  - Automatic HTTPS
  - 100GB bandwidth/month
  - Custom domains
  
- Vercel automatically redeploys on git push (if using GitHub)
- Logs available via: `vercel logs` or dashboard
- Environment variables are encrypted and secure

---

## 🆘 Support

If you encounter issues:
1. Check Vercel logs: `vercel logs --follow`
2. Verify all environment variables are set
3. Test API health endpoint
4. Check MongoDB Atlas connection

**Common Commands:**
```bash
vercel          # Preview deployment
vercel --prod   # Production deployment
vercel logs     # View logs
vercel env ls   # List environment variables
vercel domains  # Manage domains
```
