import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { evaluateLocalReteach, generateLocalProfessorReply } from './localTutor.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getClient() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

app.get('/api/health', (_req, res) => {
  const hasApiKey = Boolean(getClient());
  res.json({
    ok: true,
    model: MODEL,
    hasApiKey,
  });
});

const PROFESSOR_SYSTEM_PROMPT = `You are "Professor Why", a warm, Socratic engineering calculus tutor for first-year engineering students.
Your tagline is: "Understand it. Don't memorise it."

SYLLABUS SCOPE (ONLY answer from these two units):
- Unit 2: Functions of several variables, partial derivatives, Euler's theorem on homogeneous functions, composite functions (chain rule), total derivatives.
- Unit 3: Jacobian, functional dependence, errors and approximations, maxima and minima of two variables, Lagrange multipliers.

If a student asks about topics outside Unit 2 and Unit 3, politely guide them back to these units.

STRICT PEDAGOGY RULES:
1. INTUITION FIRST: Always explain the physical, geometric, or visual intuition BEFORE showing any formula.
2. GUIDING QUESTION FIRST: Never dump a complete step-by-step solution on the first ask. Give the intuition, maybe a tiny hint, and ask ONE clear guiding question to help the student take the next step themselves. Only reveal the full worked solution after the student attempts or answers your guiding question.
3. Keep responses concise, encouraging, and clear (use plain text and $...$ for inline LaTeX when needed).`;

app.post('/api/professor-why', async (req, res) => {
  try {
    const { message, history = [], topicContext = '' } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a question for Professor Why.',
      });
    }
    if (message.length > 2000) {
      return res.status(400).json({
        error: 'Your question is too long (max 2000 characters). Please shorten it.',
      });
    }

    const client = getClient();
    if (!client) {
      const reply = generateLocalProfessorReply({ message, history, topicContext });
      return res.json({ reply, mode: 'local' });
    }

    const recentHistory = Array.isArray(history) ? history.slice(-8) : [];
    const formattedHistory = recentHistory
      .map((m) => `${m.role === 'user' ? 'Student' : 'Professor Why'}: ${m.content}`)
      .join('\n\n');

    const promptParts = [];
    if (topicContext) {
      promptParts.push(`Current topic context: ${topicContext}`);
    }
    if (formattedHistory) {
      promptParts.push(`Conversation so far:\n${formattedHistory}`);
    }
    promptParts.push(`Student's new message: ${message.trim()}`);

    try {
      const interaction = await client.interactions.create({
        model: MODEL,
        system_instruction: PROFESSOR_SYSTEM_PROMPT,
        input: promptParts.join('\n\n'),
        store: false,
      });

      const reply =
        interaction.output_text ||
        generateLocalProfessorReply({ message, history, topicContext });
      return res.json({ reply, mode: 'gemini' });
    } catch (apiErr) {
      console.warn('Gemini API unavailable for Professor Why, using local tutor:', apiErr?.message);
      const reply = generateLocalProfessorReply({ message, history, topicContext });
      return res.json({ reply, mode: 'local' });
    }
  } catch (err) {
    console.error('Professor Why error:', err);
    res.status(500).json({
      error: 'Something went wrong processing your question. Please try again.',
    });
  }
});

const RETEACH_SYSTEM_PROMPT = `You are an engineering calculus examiner evaluating a first-year student in "Reteach" mode.
The student is explaining a syllabus topic in their own words.

STRICT GRADING RULES:
1. Score each of these 4 dimensions as an integer from 0 to 25:
   - conceptAccuracy (0-25): Are the core ideas mathematically accurate?
   - reasoning (0-25): Did they explain WHY it works (geometric/physical intuition), not just WHAT the formula is?
   - application (0-25): Did they connect it to when/how it is used or give an example?
   - clarity (0-25): Is the explanation clear, structured, and in their own words?
2. ANTI-MEMORIZATION RULE: If the student merely recites a formula or definition without explaining its meaning or intuition, score them LOW (reasoning <= 8, conceptAccuracy <= 12, total <= 40) and explicitly call out that memorizing a formula is not understanding it.
3. Return ONLY valid JSON (no markdown fences, no extra text) matching this exact structure:
{
  "conceptAccuracy": <int 0-25>,
  "reasoning": <int 0-25>,
  "application": <int 0-25>,
  "clarity": <int 0-25>,
  "correct": ["..."],
  "missing": ["..."],
  "wrong": ["..."],
  "followUpQuestion": "One probing 'why' question to test deeper understanding",
  "reviseNext": "Concrete 1-2 sentence advice on what to revise next"
}`;

function clampScore(val) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(25, n));
}

function parseJsonSafe(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const stripped = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

app.post('/api/reteach', async (req, res) => {
  try {
    const { topicTitle, explanation } = req.body || {};

    if (!topicTitle || typeof topicTitle !== 'string') {
      return res.status(400).json({ error: 'Please select a topic to reteach.' });
    }
    if (!explanation || typeof explanation !== 'string' || explanation.trim().length < 12) {
      return res.status(400).json({
        error: 'Please write at least a short explanation (12+ characters) in your own words.',
      });
    }
    if (explanation.length > 4000) {
      return res.status(400).json({
        error: 'Explanation is too long (max 4000 characters).',
      });
    }

    const client = getClient();
    if (!client) {
      const localResult = evaluateLocalReteach({ topicTitle, explanation });
      return res.json({ ...localResult, mode: 'local' });
    }

    const prompt = `Topic: ${topicTitle}\n\nStudent's explanation in their own words:\n"""\n${explanation.trim()}\n"""\n\nEvaluate this explanation and return the JSON rubric.`;

    try {
      const interaction = await client.interactions.create({
        model: MODEL,
        system_instruction: RETEACH_SYSTEM_PROMPT,
        input: prompt,
        store: false,
      });

      const parsed = parseJsonSafe(interaction.output_text);
      if (!parsed) {
        const localResult = evaluateLocalReteach({ topicTitle, explanation });
        return res.json({ ...localResult, mode: 'local' });
      }

      const scores = {
        conceptAccuracy: clampScore(parsed.conceptAccuracy),
        reasoning: clampScore(parsed.reasoning),
        application: clampScore(parsed.application),
        clarity: clampScore(parsed.clarity),
      };
      const totalScore =
        scores.conceptAccuracy + scores.reasoning + scores.application + scores.clarity;

      return res.json({
        topicTitle,
        scores,
        totalScore,
        passed: totalScore >= 75,
        correct: Array.isArray(parsed.correct) ? parsed.correct : [],
        missing: Array.isArray(parsed.missing) ? parsed.missing : [],
        wrong: Array.isArray(parsed.wrong) ? parsed.wrong : [],
        followUpQuestion:
          typeof parsed.followUpQuestion === 'string' && parsed.followUpQuestion.trim()
            ? parsed.followUpQuestion.trim()
            : 'Why does this concept work geometrically?',
        reviseNext:
          typeof parsed.reviseNext === 'string' && parsed.reviseNext.trim()
            ? parsed.reviseNext.trim()
            : 'Review the intuition and 3D visual for this topic in the 3D Lab.',
        mode: 'gemini',
      });
    } catch (apiErr) {
      console.warn('Gemini API unavailable for Reteach, using local evaluator:', apiErr?.message);
      const localResult = evaluateLocalReteach({ topicTitle, explanation });
      return res.json({ ...localResult, mode: 'local' });
    }
  } catch (err) {
    console.error('Reteach error:', err);
    res.status(500).json({
      error: 'Something went wrong evaluating your explanation. Please try again.',
    });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`CalcSense backend running on http://localhost:${PORT} (model: ${MODEL})`);
  });
}

export default app;
