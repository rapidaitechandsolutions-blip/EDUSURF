# EduSurf Frontend

React + Vite frontend with TailwindCSS, Zustand state management, and WebSocket client.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (see `.env.example`)

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
npm run preview
```

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Router** - Routing
- **Axios** - HTTP client
- **WebSocket** - Real-time communication

## Project Structure

```
src/
├── components/     # Reusable components
│   ├── LiveBrowserFeed.jsx
│   ├── ActionLogPanel.jsx
│   ├── ResearchViewer.jsx
│   └── PromptInput.jsx
├── pages/         # Page components
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Dashboard.jsx
│   └── Notebook.jsx
├── store/         # Zustand stores
│   ├── userStore.js
│   └── notebookStore.js
├── lib/           # Utilities
│   ├── axios.js
│   └── socket.js
└── App.jsx        # Main app component
```

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:5000/api)
- `VITE_WS_URL` - WebSocket URL (default: ws://localhost:5000)

## Features

- **Authentication**: Login/Signup with JWT
- **Dashboard**: Notebook management
- **Notebook View**: Research interface with live browser feed
- **Real-time Updates**: WebSocket integration for live streaming
- **Responsive Design**: Mobile-friendly UI

## Development

The app runs on `http://localhost:5173` by default. Vite provides hot module replacement for fast development.

## Production Build

Build output goes to `dist/` directory. Deploy this to Vercel, Netlify, or any static hosting service.

