/**
 * Local syllabus-grounded Socratic tutor (Professor Why) & Rubric Evaluator (Reteach)
 * Used automatically when Gemini API is unconfigured, unbilled, or unreachable.
 */

const TOPICS = [
  {
    id: 'several-variables',
    title: 'Functions of Several Variables',
    keywords: ['several variables', 'multivariable', 'level curve', 'contour', 'domain', 'limit', 'continuity', 'surface', 'z = f(x,y)'],
    intuition:
      'Think of a 1-variable function y = f(x) as a wire bent in 2D. A 2-variable function z = f(x, y) is a whole 3D landscape (like a mountain range) where your (x, y) position on the floor determines your height z. Level curves f(x, y) = c are just horizontal slices—the exact same contour lines you see on a hiking map!',
    guidingQuestion:
      'If you walk along a single contour line (level curve) on that mountain, what happens to your height z—and what does that tell you about the change dz?',
    formulaAndSolution:
      'Along a level curve $f(x, y) = c$, your height $z$ stays constant, so $dz = 0$. When checking limits $\\lim_{(x,y)\\to(a,b)} f(x,y)$, you must get the same height from EVERY possible path (straight lines, curves, spirals), not just along the x- or y-axis.',
    requiredConcepts: [
      { label: 'Two inputs (x, y) mapping to height/output z', terms: ['two', 'input', 'x', 'y', 'height', 'output', 'surface', '3d', 'plane'] },
      { label: 'Level curves / contours as horizontal slices f(x,y) = c', terms: ['level', 'contour', 'slice', 'constant', 'height'] },
      { label: 'Path-independent limits for continuity', terms: ['limit', 'path', 'direction', 'continuous', 'continuity', 'approach'] },
    ],
    followUpWhy: 'Why is checking limits along just the x-axis and y-axis not enough to prove a 2D limit exists?',
    reviseNext: 'Open "Functions of Several Variables" in the 3D Lab and inspect how the contour lines projected on the floor match the 3D peaks and valleys.',
  },
  {
    id: 'partial-derivatives',
    title: 'Partial Derivatives',
    keywords: ['partial', 'df/dx', 'df/dy', 'tangent plane', 'slice', 'fx', 'fy', 'rate of change'],
    intuition:
      'Standing on a hillside, the slope depends on which direction you face. A partial derivative freezes one direction so you only look along one axis at a time: ∂f/∂x is your slope if you walk due East (y frozen), and ∂f/∂y is your slope if you walk due North (x frozen). Together, those two perpendicular tangent lines define a flat tangent plane kissing the surface.',
    guidingQuestion:
      'Suppose at some point on a smooth hill, both ∂f/∂x = 0 and ∂f/∂y = 0. What would the tangent plane look like at that point?',
    formulaAndSolution:
      'When both $f_x = 0$ and $f_y = 0$, the tangent plane is completely horizontal ($z = z_0$). In general, the tangent plane at $(x_0, y_0)$ is $z - z_0 = f_x(x_0, y_0)(x - x_0) + f_y(x_0, y_0)(y - y_0)$.',
    requiredConcepts: [
      { label: 'Holding the other variable constant while differentiating', terms: ['constant', 'freeze', 'fixed', 'hold', 'one variable', 'other'] },
      { label: 'Geometric meaning as slope along x-slice or y-slice', terms: ['slope', 'slice', 'direction', 'curve', 'axis', 'east', 'north', 'tangent'] },
      { label: 'Combining both slopes to form the tangent plane', terms: ['plane', 'tangent plane', 'linear', 'both'] },
    ],
    followUpWhy: 'Why do two tangent lines (along x and along y) determine a unique tangent plane at a smooth point?',
    reviseNext: 'Use the x₀ and y₀ sliders in the 3D Lab under "Partial Derivatives" to watch the blue/pink slices and amber tangent plane tilt.',
  },
  {
    id: 'eulers-theorem',
    title: "Euler's Theorem on Homogeneous Functions",
    keywords: ['euler', 'homogeneous', 'degree', 'f(tx, ty)', 'scaling', 'scale'],
    intuition:
      'A homogeneous function of degree n is one with predictable scaling: if you stretch both x and y by factor t (like zooming a blueprint by 2×), the output multiplies by tⁿ (area scales by 2², volume by 2³). Euler’s theorem connects that global scaling degree n directly to the local weighted slopes x·fₓ + y·fᵧ.',
    guidingQuestion:
      'If f(x, y) = x² + xy + y², what happens to f(tx, ty) when you double both x and y (t = 2)—and what does that make the degree n?',
    formulaAndSolution:
      'Since $f(2x, 2y) = 4(x^2 + xy + y^2) = 2^2 f(x, y)$, the degree is $n = 2$. By Euler’s Theorem, $x\\frac{\\partial f}{\\partial x} + y\\frac{\\partial f}{\\partial y} = n\\,f(x, y) = 2f(x, y)$.',
    requiredConcepts: [
      { label: 'Scaling property f(tx, ty) = tⁿ f(x, y)', terms: ['scale', 'scaling', 'tx', 'ty', 't^n', 'degree', 'homogeneous', 'multiply'] },
      { label: 'Relation x·fₓ + y·fᵧ = n·f', terms: ['x', 'y', 'n', 'weighted', 'sum', 'euler'] },
      { label: 'Using it to simplify PDEs or trig-wrapped homogeneous functions', terms: ['prove', 'simplify', 'sin', 'cos', 'tan', 'log', 'application', 'use'] },
    ],
    followUpWhy: 'Why must you rewrite u = sin⁻¹((x²+y²)/(x+y)) as sin(u) before applying Euler’s theorem?',
    reviseNext: 'Try the "Euler\'s Theorem" preset in the 3D Lab and drag the scaling slider t to compare x·fₓ + y·fᵧ with n·f.',
  },
  {
    id: 'composite-functions',
    title: 'Composite Functions (Chain Rule)',
    keywords: ['composite', 'chain rule', 'dz/dt', 'parametric', 'polar', 'u, v'],
    intuition:
      'Imagine walking along a curved path (x(t), y(t)) on the floor while a mountain z = f(x, y) rises above you. Your total vertical climb rate dz/dt comes from two sources: how fast you move East times the Eastward steepness, PLUS how fast you move North times the Northward steepness.',
    guidingQuestion:
      'If your path (x(t), y(t)) happens to follow a flat contour line of f(x, y), what must the two terms fₓ(dx/dt) and fᵧ(dy/dt) add up to?',
    formulaAndSolution:
      'Along a contour line $z$ is constant, so $\\frac{dz}{dt} = \\frac{\\partial f}{\\partial x}\\frac{dx}{dt} + \\frac{\\partial f}{\\partial y}\\frac{dy}{dt} = 0$. The two contributions cancel each other out!',
    requiredConcepts: [
      { label: 'Indirect dependence: z depends on x, y which depend on t (or u, v)', terms: ['depend', 'path', 'parameter', 't', 'intermediate', 'indirect'] },
      { label: 'Adding contributions through both x and y', terms: ['sum', 'add', 'both', 'x', 'y', 'through', 'contribution'] },
      { label: 'Application to moving particles or coordinate changes (e.g. polar)', terms: ['polar', 'coordinate', 'particle', 'time', 'rate', 'change'] },
    ],
    followUpWhy: 'Why is dz/dt an ordinary derivative while ∂f/∂x is a partial derivative in the chain rule formula?',
    reviseNext: 'Open "Composite Functions" in the 3D Lab and drag the parameter t slider to trace the green curve climbing and descending on the surface.',
  },
  {
    id: 'total-derivatives',
    title: 'Total Derivatives',
    keywords: ['total derivative', 'total differential', 'dz', 'implicit', 'dy/dx'],
    intuition:
      'When both x and y nudge simultaneously by tiny amounts dx and dy, you don’t stay on a single axis slice—you step diagonally onto the tangent plane. The total differential dz = fₓ dx + fᵧ dy is simply the height change on that tangent plane.',
    guidingQuestion:
      'If a curve is defined implicitly by f(x, y) = c (so z never changes, dz = 0), how can you rearrange dz = fₓ dx + fᵧ dy to find dy/dx?',
    formulaAndSolution:
      'Setting $dz = 0$ gives $f_x\\,dx + f_y\\,dy = 0 \\implies \\frac{dy}{dx} = -\\frac{f_x}{f_y}$ (provided $f_y \\neq 0$).',
    requiredConcepts: [
      { label: 'Simultaneous small changes dx and dy', terms: ['both', 'simultaneous', 'dx', 'dy', 'change', 'nudge', 'shift'] },
      { label: 'Linear change along the tangent plane dz = fₓdx + fᵧdy', terms: ['tangent', 'plane', 'linear', 'dz', 'sum'] },
      { label: 'Implicit differentiation dy/dx = -fₓ/fᵧ when f(x,y) = c', terms: ['implicit', 'constant', 'zero', 'dy/dx'] },
    ],
    followUpWhy: 'Why does the implicit differentiation formula dy/dx = -fₓ/fᵧ have a minus sign?',
    reviseNext: 'Test "Total Derivatives" in the 3D Lab and compare the linear dz with the actual Δz as you increase δx and δy.',
  },
  {
    id: 'jacobian',
    title: 'Jacobian',
    keywords: ['jacobian', 'determinant', 'area', 'scaling', 'transformation', 'polar', 'invertible'],
    intuition:
      'When you switch coordinates from (x, y) to (u, v)—like Cartesian to Polar—a tiny square of area dx·dy gets stretched, rotated, and sheared into a tiny parallelogram in the (u, v) plane. The Jacobian determinant J is literally that local area-stretching factor!',
    guidingQuestion:
      'If you transform (x, y) to (u, v) and then transform straight back from (u, v) to (x, y), what should the product of the two area-scaling factors J · J\' equal?',
    formulaAndSolution:
      'Stretching and un-stretching brings you back to the original area, so $\\frac{\\partial(u,v)}{\\partial(x,y)} \\cdot \\frac{\\partial(x,y)}{\\partial(u,v)} = 1$. And in double integrals, $dx\\,dy$ becomes $|J|\\,du\\,dv$.',
    requiredConcepts: [
      { label: 'Matrix/determinant of first partial derivatives of (u, v) w.r.t (x, y)', terms: ['determinant', 'matrix', 'partial', 'u', 'v', 'ux', 'vy'] },
      { label: 'Geometric meaning as local area (or volume) scaling factor', terms: ['area', 'volume', 'scale', 'stretch', 'warp', 'parallelogram', 'distortion'] },
      { label: 'Use in change of variables in multiple integrals or invertibility', terms: ['integral', 'polar', 'coordinate', 'inverse', 'change of variables'] },
    ],
    followUpWhy: 'Why do we take the absolute value |J| when changing variables in a double integral?',
    reviseNext: 'Open "Jacobian" in the 3D Lab to see how the (x, y) square grid warps into the (u, v) plane.',
  },
  {
    id: 'functional-dependence',
    title: 'Functional Dependence',
    keywords: ['functional dependence', 'dependent', 'j = 0', 'relation', 'collapse'],
    intuition:
      'If u and v are functionally dependent (for example, u = x + y and v = (x + y)² = u²), they aren’t truly two independent directions. A whole 2D patch of (x, y) inputs collapses onto a thin 1D curve in the (u, v) plane—which has zero 2D area! That’s why the area-scaling factor J must be identically zero.',
    guidingQuestion:
      'If a 2D square in (x, y) collapses onto a 1D curve in (u, v), what is the area of that 1D curve—and what does that force the Jacobian J to be?',
    formulaAndSolution:
      'A 1D curve has zero 2D area, so the area-scaling factor $J = \\frac{\\partial(u,v)}{\\partial(x,y)} \\equiv 0$ everywhere. Once $J \\equiv 0$, you eliminate $x$ and $y$ to find the hidden relation $F(u, v) = 0$.',
    requiredConcepts: [
      { label: 'One function can be written in terms of the other (hidden relation F(u,v)=0)', terms: ['relation', 'express', 'terms of', 'tied', 'dependent', 'equation'] },
      { label: 'Geometric collapse of 2D region onto a 1D curve (zero area)', terms: ['collapse', 'curve', '1d', 'zero area', 'area', 'flat'] },
      { label: 'Jacobian J ≡ 0 everywhere as the test condition', terms: ['jacobian', 'zero', '0', 'determinant'] },
    ],
    followUpWhy: 'If J = 0 only at a single point (x₀, y₀) rather than identically everywhere, are u and v necessarily functionally dependent?',
    reviseNext: 'Check "Functional Dependence" in the 3D Lab—notice how the entire 2D grid collapses onto a single parabola v = u²!',
  },
  {
    id: 'errors-approximations',
    title: 'Errors and Approximations',
    keywords: ['error', 'approximation', 'percentage', 'tolerance', 'delta', 'linearization'],
    intuition:
      'Real engineering instruments always have small tolerances δx and δy. Instead of recomputing a messy nonlinear formula, we ride the flat tangent plane near (x₀, y₀) to estimate the output error δz ≈ fₓ δx + fᵧ δy. For products like V = πr²h, taking logs turns powers into simple percentage multipliers!',
    guidingQuestion:
      'In a cylinder V = πr²h, if radius r has a 1% error and height h has a 1% error, which one hurts the volume accuracy more—and why?',
    formulaAndSolution:
      'Taking logs gives $\\frac{\\delta V}{V} \\approx 2\\frac{\\delta r}{r} + 1\\frac{\\delta h}{h}$. Radius $r$ is squared, so its 1% error causes a **2%** volume error—twice as much as height $h$!',
    requiredConcepts: [
      { label: 'Using the tangent plane / differential δz ≈ fₓδx + fᵧδy for small errors', terms: ['tangent', 'linear', 'small', 'differential', 'approximate', 'sensitivity'] },
      { label: 'Relative / percentage error via logarithms for products/powers', terms: ['percentage', 'relative', 'log', 'power', 'exponent', 'product'] },
      { label: 'Worst-case error adds absolute magnitudes', terms: ['maximum', 'worst', 'tolerance', 'measurement', 'instrument', 'sensor'] },
    ],
    followUpWhy: 'Why does the linear error approximation δz ≈ fₓδx + fᵧδy become inaccurate when δx and δy are large?',
    reviseNext: 'Open "Errors and Approximations" in the 3D Lab and increase δx, δy to watch the red error bar |Δz − dz| grow.',
  },
  {
    id: 'maxima-minima',
    title: 'Maxima and Minima of Two Variables',
    keywords: ['maxima', 'minima', 'maximum', 'minimum', 'saddle', 'critical', 'stationary', 'hessian', 'rt - s^2', 'second derivative'],
    intuition:
      'At the bottom of a bowl (minimum), top of a dome (maximum), or center of a Pringle chip (saddle), the ground is momentarily flat: both slopes fₓ = 0 and fᵧ = 0. To tell them apart, we check curvature D = r·t − s²: if D > 0, both directions curve the same way (bowl or dome); if D < 0, one direction curves up and the other curves down (saddle)!',
    guidingQuestion:
      'At a saddle point like (0, 0) on f(x, y) = x³ + y³ − 3xy, both fₓ = 0 and fᵧ = 0. Why is it neither a minimum nor a maximum?',
    formulaAndSolution:
      'Because moving along one direction raises $z$ while moving along another lowers $z$! Algebraically, $D = r t - s^2 < 0$ (at $(0,0)$, $r=0, t=0, s=-3 \\implies D = -9 < 0$). At $(1,1)$, $r=6, t=6, s=-3 \\implies D = 27 > 0$ and $r > 0$, confirming a local minimum.',
    requiredConcepts: [
      { label: 'Critical/stationary points where fₓ = 0 and fᵧ = 0 (flat tangent plane)', terms: ['fx', 'fy', 'zero', 'flat', 'stationary', 'critical', 'gradient'] },
      { label: 'Second derivative test D = rt - s² (curvature check)', terms: ['d', 'rt', 'hessian', 'curvature', 'second derivative', 'test'] },
      { label: 'Distinguishing minimum (D>0, r>0), maximum (D>0, r<0), and saddle (D<0)', terms: ['saddle', 'minimum', 'maximum', 'bowl', 'dome', 'opposite'] },
    ],
    followUpWhy: 'Why is the second derivative test inconclusive when D = rt − s² = 0?',
    reviseNext: 'Plot x^3 + y^3 - 3*x*y in the 3D Lab and click the (0,0) Saddle and (1,1) Minimum rows in the Critical Points table.',
  },
  {
    id: 'lagrange-multipliers',
    title: 'Lagrange Multipliers',
    keywords: ['lagrange', 'multiplier', 'constraint', 'g(x,y)', 'lambda', 'nabla'],
    intuition:
      'Imagine hiking on a mountain f(x, y) while forced to stay on a fenced trail g(x, y) = c. As long as your trail crosses contour lines of f, you can still go higher or lower along the trail. At the highest or lowest point on the trail, the trail must just kiss (be tangent to) a contour line—meaning ∇f and ∇g point in the exact same (or opposite) direction: ∇f = λ∇g!',
    guidingQuestion:
      'If your trail g(x, y) = c crosses a contour line of f(x, y) at an angle instead of being tangent, why can’t that crossing point be a constrained maximum or minimum?',
    formulaAndSolution:
      'If the trail crosses a contour line at an angle, walking one way along the trail goes uphill (higher contour) and walking the other way goes downhill (lower contour)—so you aren’t at an extremum yet! At the extremum, $\\nabla f = \\lambda \\nabla g$ and $g(x, y) = c$.',
    requiredConcepts: [
      { label: 'Optimizing f(x,y) while forced to stay on constraint g(x,y) = c', terms: ['constraint', 'trail', 'curve', 'subject to', 'g(x,y)', 'restricted'] },
      { label: 'Geometric tangency: contour of f is tangent to constraint g = c', terms: ['tangent', 'contour', 'parallel', 'same direction', 'gradient', 'perpendicular'] },
      { label: 'Condition ∇f = λ∇g (or Lagrangian L = f - λ(g - c))', terms: ['lambda', 'multiplier', 'lagrangian', 'gradient'] },
    ],
    followUpWhy: 'Why does ∇f being parallel to ∇g mean the constraint curve is tangent to a level curve of f?',
    reviseNext: 'Open "Lagrange Multipliers" in the 3D Lab to see the blue constraint curve g(x,y) = 0 lifted onto the 3D surface with its constrained minimum marked.',
  },
];

function detectTopic(text, topicContext = '') {
  const combined = `${topicContext} ${text}`.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const t of TOPICS) {
    let score = 0;
    if (combined.includes(t.title.toLowerCase())) score += 5;
    for (const kw of t.keywords) {
      if (combined.includes(kw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return bestScore > 0 ? best : null;
}

/**
 * Generate a Professor Why reply locally (intuition first, guiding question before full solution).
 */
export function generateLocalProfessorReply({ message, history = [], topicContext = '' }) {
  const recentText = history.slice(-4).map((m) => m.content).join(' ');
  const topic = detectTopic(message, topicContext) || detectTopic(recentText, topicContext);

  if (!topic) {
    return (
      "Great question! Remember I focus specifically on **Unit 2** (functions of several variables, partial derivatives, Euler's theorem, composite functions, total derivatives) and **Unit 3** (Jacobian, functional dependence, errors & approximations, maxima/minima, Lagrange multipliers).\n\n" +
      'Which of those topics are you working on right now, and what part feels confusing—the geometric picture or when to apply it?'
    );
  }

  // Check if student is responding to a previous guiding question from Professor Why
  const userTurns = history.filter((m) => m.role === 'user').length;
  const isFollowUp =
    userTurns >= 1 &&
    (message.length < 180 ||
      /because|zero|0|constant|parallel|tangent|equal|min|max|saddle|degree|2|n/i.test(message));

  if (isFollowUp) {
    return (
      `Nice thinking on **${topic.title}**! Here is how that clicks together:\n\n` +
      `${topic.formulaAndSolution}\n\n` +
      `Try exploring **${topic.title}** in the **3D Lab** tab to see this live—or ask me another "why" if any step still feels blurry!`
    );
  }

  return (
    `**Intuition for ${topic.title}:**\n` +
    `${topic.intuition}\n\n` +
    `**Guiding Question:** ${topic.guidingQuestion}\n\n` +
    `*(Reply with your guess—even a rough one—and we'll connect it to the formula together!)*`
  );
}

/**
 * Evaluate a student's Reteach explanation locally using a strict anti-memorization rubric.
 */
export function evaluateLocalReteach({ topicTitle, explanation }) {
  const topic =
    TOPICS.find((t) => t.title.toLowerCase() === topicTitle.toLowerCase()) ||
    detectTopic(topicTitle, topicTitle) ||
    TOPICS[1];

  const text = explanation.trim();
  const lower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  // Detect formula-only recitation (lots of math symbols/equations, very few intuition/why words)
  const intuitionWords = [
    'because', 'means', 'imagine', 'visual', 'geometrically', 'intuitively', 'slope',
    'hill', 'mountain', 'surface', 'plane', 'freeze', 'fixed', 'stretch', 'area',
    'collapse', 'trail', 'contour', 'why', 'like', 'basically', 'in other words',
  ];
  const intuitionHits = intuitionWords.filter((w) => lower.includes(w)).length;
  const hasMathSymbols = /[=∂∇λ^*/+]|d[xyz]\/d[xyz]|f_x|f_y/.test(text);
  const looksLikeFormulaRecitation =
    (hasMathSymbols && intuitionHits === 0 && wordCount < 28) ||
    (wordCount < 12 && intuitionHits === 0);

  // Check topic-specific required concepts
  const correct = [];
  const missing = [];
  const wrong = [];

  for (const c of topic.requiredConcepts) {
    const matched = c.terms.some((term) => lower.includes(term));
    if (matched) {
      correct.push(`Covered: ${c.label}.`);
    } else {
      missing.push(`Missing: ${c.label}.`);
    }
  }

  const conceptRatio = correct.length / topic.requiredConcepts.length;

  // Application check
  const appWords = ['use', 'used', 'when', 'example', 'for instance', 'apply', 'problem', 'find', 'estimate', 'optimize', 'integral'];
  const appHits = appWords.filter((w) => lower.includes(w)).length;

  let conceptAccuracy = Math.round(6 + conceptRatio * 18);
  let reasoning = Math.round(4 + Math.min(intuitionHits, 4) * 5);
  let application = Math.round(5 + Math.min(appHits, 3) * 6 + (conceptRatio > 0.5 ? 2 : 0));
  let clarity = Math.round(6 + Math.min(wordCount / 6, 12) + (intuitionHits > 0 ? 6 : 0));

  if (looksLikeFormulaRecitation) {
    conceptAccuracy = Math.min(conceptAccuracy, 11);
    reasoning = Math.min(reasoning, 6);
    application = Math.min(application, 9);
    clarity = Math.min(clarity, 12);
    wrong.push(
      'You recited a formula or short definition without explaining WHY it works or what it means visually. Memorising formulas without understanding scores low in Reteach.'
    );
  }

  if (wordCount < 15 && !looksLikeFormulaRecitation) {
    missing.push('Your explanation is quite brief—add a concrete example or explain when engineers use this.');
  }

  const clamp25 = (n) => Math.max(0, Math.min(25, n));
  const scores = {
    conceptAccuracy: clamp25(conceptAccuracy),
    reasoning: clamp25(reasoning),
    application: clamp25(application),
    clarity: clamp25(clarity),
  };
  const totalScore =
    scores.conceptAccuracy + scores.reasoning + scores.application + scores.clarity;

  return {
    topicTitle: topic.title,
    scores,
    totalScore,
    passed: totalScore >= 75,
    correct,
    missing,
    wrong,
    followUpQuestion: topic.followUpWhy,
    reviseNext: topic.reviseNext,
  };
}
