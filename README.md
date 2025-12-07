# EduSurf Live Research

A production-ready SaaS application for automated web research with live browser streaming, AI-powered synthesis, and notebook management.

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication with refresh tokens
- **Notebook System**: Organize research entries in notebooks
- **Live Browser Automation**: Real-time browser streaming (like Surf.new)
- **AI-Powered Research**: Groq API integration for research planning and synthesis
- **Real-time Updates**: WebSocket-based live browser feed and action logs
- **Modern UI**: Beautiful, responsive React frontend with TailwindCSS

## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- Groq API key ([Get one here](https://console.groq.com/))

## 🛠️ Installation

### 1. Clone and Setup

```bash
# Navigate to project directory
cd FInal_EDUSURF
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/edusurf
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/edusurf

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Groq API
GROQ_API_KEY=your-groq-api-key-here

# CORS
FRONTEND_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
```

## 🏃 Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- WebSocket: ws://localhost:5000

### Production Mode

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## 📁 Project Structure

```
FInal_EDUSURF/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # Express routes
│   │   ├── middleware/      # Auth middleware
│   │   ├── utils/           # Browser engine, Groq client, etc.
│   │   ├── server.js        # Main server file
│   │   └── app.js           # Express app (if needed)
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── pages/           # Page components
    │   ├── store/           # Zustand stores
    │   ├── lib/             # Utilities (axios, socket)
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── .env
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### Notebooks
- `GET /api/notebooks` - List notebooks
- `GET /api/notebooks/:id` - Get notebook
- `POST /api/notebooks` - Create notebook
- `PUT /api/notebooks/:id` - Update notebook
- `DELETE /api/notebooks/:id` - Delete notebook

### Entries
- `POST /api/notebooks/:id/entries` - Add entry
- `PUT /api/notebooks/:id/entries/:entryId` - Update entry
- `DELETE /api/notebooks/:id/entries/:entryId` - Delete entry

### Research Engine
- `POST /api/engine/research` - Start research automation

## 🌐 WebSocket Events

The WebSocket server broadcasts the following events:

- `connected` - Client connected
- `frame` - Browser screenshot frame (base64)
- `log` - Action log message
- `action` - Browser action (navigate, scroll, click, etc.)
- `complete` - Research completed
- `error` - Error occurred

## 🚢 Deployment

### Backend (Render/Railway/Heroku)

1. Set environment variables in your hosting platform
2. Ensure MongoDB Atlas is configured
3. Deploy the backend folder

**Render:**
- Create a new Web Service
- Build command: `cd backend && npm install`
- Start command: `cd backend && npm start`

### Frontend (Vercel/Netlify)

1. Set environment variables:
   - `VITE_API_URL` - Your backend API URL
   - `VITE_WS_URL` - Your WebSocket URL (wss:// for production)

2. Build command: `npm run build`
3. Output directory: `dist`

**Vercel:**
```bash
cd frontend
vercel --prod
```

**Note:** For WebSocket in production, ensure your backend supports WSS (secure WebSocket).

## 🔒 Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Helmet.js for security headers
- CORS configuration
- Rate limiting
- Input validation
- Error handling

## 🧪 Testing the Application

1. **Sign Up**: Create a new account
2. **Create Notebook**: Click "New Notebook" on dashboard
3. **Start Research**: Enter a prompt like:
   - "Research the latest AI news and summarize it"
   - "Find information about quantum computing"
   - "What are the latest trends in web development?"
4. **Watch Live**: See the browser automation in real-time
5. **View Results**: Check the synthesized research results

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally, or
- Check MongoDB Atlas connection string
- Verify network access for Atlas

### Puppeteer Issues
- On Linux, you may need: `sudo apt-get install -y chromium-browser`
- On Windows, Puppeteer should download Chromium automatically

### WebSocket Connection Issues
- Check that the backend WebSocket server is running
- Verify CORS settings
- In production, ensure WSS (secure WebSocket) is configured

### Groq API Errors
- Verify your API key is correct
- Check API rate limits
- Ensure you have credits in your Groq account

## 📝 Environment Variables Reference

### Backend
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `GROQ_API_KEY` - Groq API key
- `FRONTEND_URL` - Frontend URL for CORS

### Frontend
- `VITE_API_URL` - Backend API URL
- `VITE_WS_URL` - WebSocket server URL

## 🤝 Contributing

This is a production-ready application. For improvements:
1. Test thoroughly
2. Follow existing code patterns
3. Update documentation
4. Ensure security best practices

## 📄 License

This project is proprietary software.

## 🎯 Next Steps

- Add more AI models support
- Implement research templates
- Add export functionality (PDF, Markdown)
- Enhance browser automation capabilities
- Add collaboration features
- Implement search within notebooks

---

**Built with ❤️ for automated research**

