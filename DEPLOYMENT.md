# Deployment Guide

Complete guide for deploying EduSurf Live Research to production.

## 🚀 Quick Deployment

### Backend (Render/Railway/Heroku)

#### Option 1: Render

1. **Create New Web Service**
   - Connect your GitHub repository
   - Select the `backend` folder as root directory

2. **Environment Variables**
   ```
   PORT=5000
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/edusurf
   JWT_SECRET=<generate-strong-secret>
   JWT_REFRESH_SECRET=<generate-strong-secret>
   GROQ_API_KEY=<your-groq-key>
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   ```

3. **Build Settings**
   - Build Command: `npm install`
   - Start Command: `npm start`

4. **WebSocket Support**
   - Render supports WebSocket out of the box
   - Your WebSocket URL will be: `wss://your-backend.onrender.com`

#### Option 2: Railway

1. **Create New Project**
   - Connect GitHub repo
   - Add MongoDB service (or use external Atlas)

2. **Configure Service**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`

3. **Environment Variables** (same as Render)

4. **WebSocket**: Railway supports WebSocket automatically

#### Option 3: Heroku

1. **Create App**
   ```bash
   heroku create your-app-name
   cd backend
   heroku git:remote -a your-app-name
   ```

2. **Set Environment Variables**
   ```bash
   heroku config:set MONGODB_URI=...
   heroku config:set JWT_SECRET=...
   heroku config:set GROQ_API_KEY=...
   # ... etc
   ```

3. **Deploy**
   ```bash
   git push heroku main
   ```

### Frontend (Vercel/Netlify)

#### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel
   ```

3. **Environment Variables** (in Vercel dashboard)
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   VITE_WS_URL=wss://your-backend.onrender.com
   ```

4. **Production Deployment**
   ```bash
   vercel --prod
   ```

#### Option 2: Netlify

1. **Connect Repository**
   - Go to Netlify dashboard
   - Connect GitHub repo

2. **Build Settings**
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`

3. **Environment Variables** (same as Vercel)

## 🔐 Security Checklist

- [ ] Use strong, unique JWT secrets (32+ characters)
- [ ] Enable HTTPS/WSS in production
- [ ] Set proper CORS origins
- [ ] Use MongoDB Atlas with IP whitelist
- [ ] Enable rate limiting
- [ ] Set secure environment variables
- [ ] Disable debug logging in production

## 🌐 Domain Configuration

### Custom Domain (Vercel)

1. Add domain in Vercel dashboard
2. Update DNS records as instructed
3. Update `FRONTEND_URL` in backend env

### SSL Certificates

- Vercel: Automatic SSL
- Render: Automatic SSL
- Railway: Automatic SSL

## 📊 MongoDB Atlas Setup

1. **Create Cluster**
   - Go to MongoDB Atlas
   - Create free M0 cluster

2. **Database Access**
   - Create database user
   - Set strong password

3. **Network Access**
   - Add IP: `0.0.0.0/0` (or specific IPs)
   - Or use VPC peering for better security

4. **Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/edusurf?retryWrites=true&w=majority
   ```

## 🔧 Production Optimizations

### Backend

1. **Enable Compression**
   ```javascript
   import compression from 'compression';
   app.use(compression());
   ```

2. **Set Production Port**
   ```javascript
   const PORT = process.env.PORT || 5000;
   ```

3. **Error Handling**
   - Don't expose stack traces in production
   - Log errors to external service (Sentry, etc.)

### Frontend

1. **Environment Variables**
   - Use production API URLs
   - Enable production optimizations

2. **Build Optimization**
   - Vite automatically optimizes builds
   - Check bundle size

## 🧪 Testing Production

1. **Health Check**
   ```bash
   curl https://your-backend.onrender.com/health
   ```

2. **WebSocket Test**
   ```javascript
   const ws = new WebSocket('wss://your-backend.onrender.com?sessionId=test');
   ```

3. **API Test**
   ```bash
   curl -X POST https://your-backend.onrender.com/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test123","name":"Test"}'
   ```

## 📈 Monitoring

### Recommended Services

- **Backend**: Render/Railway built-in monitoring
- **Frontend**: Vercel Analytics
- **Errors**: Sentry
- **Logs**: Logtail, Papertrail

## 🔄 CI/CD

### GitHub Actions Example

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Render
        run: |
          # Add Render deploy hook

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        run: |
          npm i -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## 🐛 Troubleshooting

### WebSocket Issues

- Ensure WSS (secure WebSocket) in production
- Check CORS settings
- Verify WebSocket support on hosting platform

### CORS Errors

- Update `FRONTEND_URL` in backend
- Check allowed origins
- Verify credentials setting

### MongoDB Connection

- Check IP whitelist
- Verify connection string
- Test connection locally first

## 📝 Post-Deployment

1. Test all features
2. Monitor error logs
3. Set up alerts
4. Document any custom configurations
5. Create backup strategy for MongoDB

---

**Need Help?** Check the main README.md for more details.

