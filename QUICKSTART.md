# Quick Start Guide

Get EduSurf Live Research running in 5 minutes!

## ⚡ Prerequisites

- Node.js 18+ installed
- MongoDB running (local or Atlas)
- Groq API key ([Get it here](https://console.groq.com/))

## 🚀 Setup Steps

### 1. Backend Setup (2 minutes)

```bash
cd backend
npm install
```

Copy environment file:
```bash
# Windows PowerShell
Copy-Item env.example .env

# Linux/Mac
cp env.example .env
```

Edit `.env` and add:
- Your MongoDB connection string
- Your Groq API key
- Strong JWT secrets

Start backend:
```bash
npm run dev
```

✅ Backend running on http://localhost:5000

### 2. Frontend Setup (2 minutes)

```bash
cd frontend
npm install
```

Copy environment file:
```bash
# Windows PowerShell
Copy-Item env.example .env

# Linux/Mac
cp env.example .env
```

Start frontend:
```bash
npm run dev
```

✅ Frontend running on http://localhost:5173

### 3. Test the Application (1 minute)

1. Open http://localhost:5173
2. Click "Sign up"
3. Create an account
4. Create a notebook
5. Enter a research prompt like:
   - "Research the latest AI news"
   - "Find information about quantum computing"
6. Watch the live browser automation!

## 🎯 What to Expect

1. **Sign Up/Login**: Create your account
2. **Dashboard**: See all your notebooks
3. **Notebook**: 
   - Left: Entry list
   - Center: Research results
   - Right: Live browser feed + logs
   - Bottom: Prompt input

4. **Research Flow**:
   - Enter prompt → Click Send
   - Watch browser automation in real-time
   - See action logs
   - Get AI-synthesized results

## 🔧 Troubleshooting

### Backend won't start
- Check MongoDB is running
- Verify `.env` file exists
- Check port 5000 is available

### Frontend won't start
- Check port 5173 is available
- Verify `.env` file exists
- Try `npm install` again

### WebSocket not connecting
- Ensure backend is running
- Check `VITE_WS_URL` in frontend `.env`
- Verify CORS settings

### Puppeteer errors
- On Linux: `sudo apt-get install -y chromium-browser`
- On Windows: Should work automatically
- Check internet connection (downloads Chromium)

### Groq API errors
- Verify API key is correct
- Check you have API credits
- Verify internet connection

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Explore the codebase to understand the architecture

## 🎉 You're Ready!

Your EduSurf Live Research application is now running. Start researching!

---

**Need Help?** Check the main README.md or open an issue.

