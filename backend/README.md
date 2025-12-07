# EduSurf Backend

Express.js backend server with MongoDB, WebSocket support, and Puppeteer automation.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (see `.env.example`)

3. Start server:
```bash
npm run dev  # Development with auto-reload
npm start    # Production
```

## Key Features

- RESTful API with Express
- MongoDB with Mongoose
- JWT Authentication
- WebSocket server for live streaming
- Puppeteer browser automation
- Groq AI integration
- Rate limiting and security middleware

## API Documentation

See main README.md for API endpoints.

## WebSocket

The WebSocket server runs on the same port as the HTTP server. Clients connect with:
```
ws://localhost:5000?sessionId=<session-id>
```

## Browser Automation

The browser engine uses Puppeteer to:
- Navigate to web pages
- Extract content
- Take screenshots
- Stream live frames via WebSocket

## Environment Variables

Required variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `GROQ_API_KEY` - Groq API key

See `.env.example` for all variables.

