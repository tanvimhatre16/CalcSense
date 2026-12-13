# CalcSense
> "Understand it. Don't memorise it."

Interactive multivariable calculus studio for first-year engineering students (Unit 2 & Unit 3).

## Setup
1. **Backend (`server/`)**:
   - Copy `server/.env.example` to `server/.env` and set `GEMINI_API_KEY=...`
   - Run `npm start` inside `server/` (runs on `http://localhost:3001`)
2. **Frontend (`client/`)**:
   - Run `npm run dev` inside `client/` (runs on `http://localhost:5173`, proxies `/api` to `:3001`)
