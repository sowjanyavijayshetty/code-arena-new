# Code Crest — Competition Platform

## Quick Start

### Backend
```bash
cd backend && npm install && node server.js
```

### Frontend
```bash
cd frontend && npm install && npm start
```

## Deployment (Render + Vercel)

### Backend (Render)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `node server.js`
- Environment variables:
  - `FRONTEND_URL` = your Vercel URL (e.g. https://code-arena.vercel.app)
  - `JUDGE0_URL` = your Judge0 URL (optional, for Python/Java/C/C++/C#)
  - `JUDGE0_KEY` = your Judge0 RapidAPI key (optional)

### Frontend (Vercel)
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `build`
- Environment variables:
  - `REACT_APP_API_URL` = your Render backend URL (e.g. https://code-arena-xxx.onrender.com)

## Admin
- URL: `/admin/login`
- Default password: `arena2024`

## Session Logic
1. Participant enters session ID → POST /join (locks session, returns token)
2. If opponent not yet in → shows Waiting screen, polls /poll every 2s (read-only)
3. Both logged in → question + timer start simultaneously on both screens
4. First to pass all tests → opponent's session auto-closes
5. Tab close → POST /leave via sendBeacon → session freed (unless already solved)

## Languages
- JavaScript (Node.js) — runs natively, no Judge0 needed
- Python 3, Java, C, C++, C# — require Judge0
