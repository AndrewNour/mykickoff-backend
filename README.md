# MyKickOff Backend (Midnight Broadcast Edition)

Standalone Node.js + Express + TypeScript + Mongoose (MongoDB) + Socket.IO backend. Deployable independently to Railway, Render, Fly.io, or any Docker VPS.

## Quick Start
```bash
npm install
npm run seed
npm run dev
```

## Production Build & Deploy
```bash
npm run build
npm start
```
Or deploy directly via the included `Dockerfile`. Configure environment variables from `.env.example` (never commit `.env`).
