# CalcSense — Specification

## Product Overview
- **Name**: CalcSense
- **Tagline**: "Understand it. Don't memorise it."
- **Target Audience**: First-year engineering students
- **Persistence**: `localStorage` only (no login/auth)
- **Design**: Responsive web app (desktop + mobile), clean academic/engineering studio aesthetic

## Tech Stack
- **Frontend**: React + Vite, Plotly.js (`plotly.js-dist-min` / `react-plotly.js` or direct `Plotly.newPlot`), Math.js (`mathjs`), KaTeX (`katex`)
- **Backend**: Node.js + Express, `@google/genai` (`gemini-4-hydrogen`), `dotenv`, `cors`
- **Security**: `GEMINI_API_KEY` stored in backend `.env` only, never exposed to frontend.

## Syllabus Scope
- **Unit 2**:
  1. Functions of several variables
  2. Partial derivatives
  3. Euler's theorem on homogeneous functions
  4. Composite functions
  5. Total derivatives
- **Unit 3**:
  6. Jacobian
  7. Functional dependence
  8. Errors and approximations
  9. Maxima and minima of two variables
  10. Lagrange multipliers

## Core Features & Rules
1. **3D Lab**:
   - Enter $f(x,y)$ (parsed & evaluated with Math.js)
   - Interactive 3D surface plot (rotate, zoom via Plotly.js)
   - Sliders for $(x_0, y_0)$ showing partial derivative slice curves ($x = x_0$, $y = y_0$), tangent lines along $x$ and $y$, and the tangent plane
   - Critical points computed **in code** (Math.js symbolic/numerical gradient + Hessian / 2nd derivative test), marking **maxima**, **minima**, and **saddle points** on the 3D surface
   - Interactive visual mode / preset for **every** syllabus topic (all 10 topics across Unit 2 & Unit 3)
   - Mandatory test case: $f(x,y) = x^3 + y^3 - 3xy$ must show a minimum at $(1,1)$ and a saddle at $(0,0)$
2. **Formula Sheet**:
   - Searchable, grouped by topic (Unit 2 & Unit 3)
   - KaTeX-rendered formulas
   - Plain-words meaning, "When to use it", and a "See it in 3D" link that opens the 3D Lab with that topic's interactive visual / function
3. **Professor Why**:
   - Chat box answering doubts from Unit 2 & Unit 3
   - Gives intuition before formulas, and asks a guiding question before revealing a full solution
   - Clear error messages on invalid input or API failures
4. **Reteach**:
   - Student selects a syllabus topic and explains it in their own words
   - AI scores 4 dimensions out of 25 each (total /100): Concept Accuracy, Reasoning, Application, Clarity
   - Lists what was **correct**, **missing**, or **wrong**, then asks one follow-up "why" question
   - Reciting a formula without meaning scores low
5. **Report Card**:
   - Generated after each Reteach session
   - Displays dimension scores, total score, gaps, and what to revise next
   - Saved to `localStorage`
6. **Student Passport**:
   - Student name (editable, saved in `localStorage`)
   - Topic scorecard across all 10 syllabus topics
   - Progress chart
   - Strengths & weak areas
   - Report history
   - "Stamp" earned for each topic understood (score >= 75)
