# Renoxa Chat: Frontend

**A React chat client for Renoxa: sign up, join rooms, and chat in real time over WebSocket.**

Backend: [renoxa-backend](https://github.com/TheRJHub/renoxa-backend)

## Screenshot

<!-- Add a screenshot or GIF of the chat page here, e.g. docs/screenshot.png -->
_Screenshot coming soon._

## Features

- **Login and registration** pages with the JWT stored in an auth context
- **Room list**: your group rooms and private chats
- **Live chat**: messages are sent and received over STOMP/SockJS, without polling
- **Message history**: loaded when you open a room
- **Typing indicator** for other users in the room
- **Client-side routing** with React Router, with protected routes for logged-in users

## Tech stack

React 18 · React Router 6 · Axios · STOMP.js + SockJS · CSS Modules · Create React App · nginx (Docker)

## Run with Docker

The `Dockerfile` builds the app and serves it with nginx. nginx proxies `/api` and `/ws-renoxa` to a container called `renoxa-backend`, so start the backend first (see the [backend README](https://github.com/TheRJHub/renoxa-backend#run-with-docker)) on the same Docker network:

```bash
docker build -t renoxa-frontend .
docker run -d --name renoxa-frontend --network renoxa -p 3000:80 renoxa-frontend
```

Open **http://localhost:3000**.

## Local setup

**Prerequisites:** Node.js 18+ and the backend running on `http://localhost:8080`.

```bash
npm install
npm start
```

The dev server opens **http://localhost:3000**. The API and WebSocket URLs are set in `src/services/api.js` and `src/hooks/useWebSocket.js`.

## Roadmap

- [ ] Read API / WebSocket URLs from `REACT_APP_*` env vars instead of hard-coding `localhost`
- [ ] Online / offline badges in the room list
- [ ] Unread counts and read receipts
- [ ] Send images and files
- [ ] Move from Create React App to Vite
- [ ] Merge with the backend into a single `renoxa-chat` repo
