import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLocalReteach, generateLocalProfessorReply } from './localTutor.js';

test('Professor Why gives intuition and a guiding question on initial doubt', () => {
  const reply = generateLocalProfessorReply({
    message: 'Why does a saddle point happen?',
    history: [],
    topicContext: '',
  });
  assert.match(reply, /Intuition/i);
  assert.match(reply, /Guiding Question/i);
});

test('Professor Why connects to formula after student responds to guiding question', () => {
  const reply = generateLocalProfessorReply({
    message: 'Because one direction goes up and the other goes down',
    history: [
      { role: 'user', content: 'Why does a saddle point happen?' },
      { role: 'assistant', content: 'Guiding Question: Why is it neither a min nor max?' },
    ],
    topicContext: 'Maxima and Minima of Two Variables',
  });
  assert.match(reply, /D\s*=\s*r\s*t\s*-\s*s\^2/i);
});

test('Professor Why redirects off-syllabus questions back to Unit 2 and Unit 3', () => {
  const reply = generateLocalProfessorReply({
    message: 'Explain quantum chromodynamics and quarks',
    history: [],
    topicContext: '',
  });
  assert.match(reply, /Unit 2/i);
  assert.match(reply, /Unit 3/i);
});

test('Reteach scores intuitive explanation >= 75 and passes', () => {
  const res = evaluateLocalReteach({
    topicTitle: 'Partial Derivatives',
    explanation:
      'A partial derivative means you freeze one variable constant and find the slope along the x-slice or y-slice direction on the 3D surface. Combining both slopes gives the tangent plane, which engineers use to approximate curved surfaces.',
  });
  assert.ok(res.totalScore >= 75, `Expected >= 75, got ${res.totalScore}`);
  assert.equal(res.passed, true);
  assert.ok(res.followUpQuestion.length > 5);
});

test('Reteach penalizes formula-only memorization with low score', () => {
  const res = evaluateLocalReteach({
    topicTitle: 'Partial Derivatives',
    explanation: 'df/dx = lim h->0 (f(x+h,y)-f(x,y))/h',
  });
  assert.ok(res.totalScore <= 40, `Expected <= 40, got ${res.totalScore}`);
  assert.equal(res.passed, false);
  assert.ok(res.wrong.length > 0, 'Should flag formula-only recitation');
});
