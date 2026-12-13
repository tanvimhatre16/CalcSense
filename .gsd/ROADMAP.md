# CalcSense — Roadmap & Build Order

Build and test each step in strict order:
1. **Scaffold & Math Engine**: React + Vite frontend, Node/Express backend, `.env` setup, Math.js calculus & critical-point engine.
2. **3D Lab**: Surface plotting, partial slices, tangent lines, tangent plane, critical point markers, all 10 interactive topic visuals. Test $f = x^3 + y^3 - 3xy$.
3. **Formula Sheet**: Searchable, grouped by Unit 2 & Unit 3, KaTeX, plain meaning, when to use, "See it in 3D" deep-link.
4. **Professor Why**: Express `/api/professor-why` endpoint using `@google/genai`, chat UI with intuition-first & guiding-question pedagogy, error handling.
5. **Reteach & Report Card**: Express `/api/reteach` endpoint returning structured rubric JSON (4x25), feedback lists, follow-up "why" question; Report Card view & persistence.
6. **Student Passport**: Name, topic scorecard, progress chart, strengths/weak areas, report history, 75+ stamps.
7. **Final Verification**: Unit tests for math engine, build check, server health & API error handling check, browser UI verification.
