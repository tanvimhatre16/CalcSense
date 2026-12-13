import * as math from 'mathjs';

/**
 * Safely compile a mathematical expression in x and y.
 * Returns { ok: true, node, compiled, fxNode, fyNode, fxxNode, fyyNode, fxyNode }
 * or { ok: false, error: string }.
 */
export function compileFunction2D(exprStr) {
  const cleaned = (exprStr || '').trim();
  if (!cleaned) {
    return { ok: false, error: 'Please enter a function f(x, y), e.g. x^3 + y^3 - 3*x*y.' };
  }

  try {
    const node = math.parse(cleaned);
    const compiled = node.compile();

    // Test evaluation at a safe point (avoid 0/0 by trying (1.1, 1.2) too)
    let testVal = null;
    try {
      testVal = compiled.evaluate({ x: 1.1, y: 1.2 });
    } catch {
      return { ok: false, error: 'Could not evaluate expression with variables x and y.' };
    }
    if (typeof testVal !== 'number' && !math.isComplex(testVal)) {
      return { ok: false, error: 'Expression must evaluate to a real number using x and y.' };
    }

    // Attempt symbolic derivatives
    let fxNode = null;
    let fyNode = null;
    let fxxNode = null;
    let fyyNode = null;
    let fxyNode = null;
    try {
      fxNode = math.derivative(node, 'x');
      fyNode = math.derivative(node, 'y');
      fxxNode = math.derivative(fxNode, 'x');
      fyyNode = math.derivative(fyNode, 'y');
      fxyNode = math.derivative(fxNode, 'y');
    } catch {
      // Fallback to numerical differentiation if symbolic fails
    }

    const evalFn = (x, y) => {
      try {
        const val = compiled.evaluate({ x, y });
        if (typeof val === 'number' && Number.isFinite(val)) return val;
        return NaN;
      } catch {
        return NaN;
      }
    };

    const fxCompiled = fxNode ? fxNode.compile() : null;
    const fyCompiled = fyNode ? fyNode.compile() : null;
    const fxxCompiled = fxxNode ? fxxNode.compile() : null;
    const fyyCompiled = fyyNode ? fyyNode.compile() : null;
    const fxyCompiled = fxyNode ? fxyNode.compile() : null;

    const h = 1e-5;
    const evalFx = (x, y) => {
      if (fxCompiled) {
        try {
          const v = fxCompiled.evaluate({ x, y });
          if (typeof v === 'number' && Number.isFinite(v)) return v;
        } catch {
          // fallback below
        }
      }
      return (evalFn(x + h, y) - evalFn(x - h, y)) / (2 * h);
    };

    const evalFy = (x, y) => {
      if (fyCompiled) {
        try {
          const v = fyCompiled.evaluate({ x, y });
          if (typeof v === 'number' && Number.isFinite(v)) return v;
        } catch {
          // fallback below
        }
      }
      return (evalFn(x, y + h) - evalFn(x, y - h)) / (2 * h);
    };

    const evalFxx = (x, y) => {
      if (fxxCompiled) {
        try {
          const v = fxxCompiled.evaluate({ x, y });
          if (typeof v === 'number' && Number.isFinite(v)) return v;
        } catch {
          // fallback
        }
      }
      return (evalFx(x + h, y) - evalFx(x - h, y)) / (2 * h);
    };

    const evalFyy = (x, y) => {
      if (fyyCompiled) {
        try {
          const v = fyyCompiled.evaluate({ x, y });
          if (typeof v === 'number' && Number.isFinite(v)) return v;
        } catch {
          // fallback
        }
      }
      return (evalFy(x, y + h) - evalFy(x, y - h)) / (2 * h);
    };

    const evalFxy = (x, y) => {
      if (fxyCompiled) {
        try {
          const v = fxyCompiled.evaluate({ x, y });
          if (typeof v === 'number' && Number.isFinite(v)) return v;
        } catch {
          // fallback
        }
      }
      return (evalFx(x, y + h) - evalFx(x, y - h)) / (2 * h);
    };

    return {
      ok: true,
      expression: cleaned,
      fxExpr: fxNode ? fxNode.toString() : 'numerical',
      fyExpr: fyNode ? fyNode.toString() : 'numerical',
      fxxExpr: fxxNode ? fxxNode.toString() : 'numerical',
      fyyExpr: fyyNode ? fyyNode.toString() : 'numerical',
      fxyExpr: fxyNode ? fxyNode.toString() : 'numerical',
      evalFn,
      evalFx,
      evalFy,
      evalFxx,
      evalFyy,
      evalFxy,
    };
  } catch (err) {
    return {
      ok: false,
      error: `Invalid math expression: ${err.message || 'Check syntax (e.g. use * for multiplication like 3*x*y).'}`
    };
  }
}

/**
 * Snap near-integers / near-zeroes for clean display.
 */
function snapClean(val) {
  if (Math.abs(val) < 1e-6) return 0;
  const rounded = Math.round(val);
  if (Math.abs(val - rounded) < 1e-6) return rounded;
  return Number(val.toFixed(4));
}

/**
 * Find and classify critical points of f(x, y) in [min, max]^2
 * using multi-start Newton-Raphson on grad(f) = (0, 0) + Second Derivative Test.
 */
export function findCriticalPoints(fnObj, range = [-3, 3]) {
  if (!fnObj || !fnObj.ok) return [];
  const [minR, maxR] = range;
  const { evalFn, evalFx, evalFy, evalFxx, evalFyy, evalFxy } = fnObj;

  // Build seed points: uniform grid + origin
  const seeds = [[0, 0]];
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const sx = minR + ((maxR - minR) * i) / steps;
      const sy = minR + ((maxR - minR) * j) / steps;
      seeds.push([sx, sy]);
    }
  }

  const found = [];

  for (const [sx, sy] of seeds) {
    let x = sx;
    let y = sy;

    for (let iter = 0; iter < 40; iter++) {
      const gx = evalFx(x, y);
      const gy = evalFy(x, y);
      if (!Number.isFinite(gx) || !Number.isFinite(gy)) break;

      const gradNorm = Math.hypot(gx, gy);
      if (gradNorm < 1e-9) break;

      const fxx = evalFxx(x, y);
      const fyy = evalFyy(x, y);
      const fxy = evalFxy(x, y);
      if (!Number.isFinite(fxx) || !Number.isFinite(fyy) || !Number.isFinite(fxy)) break;

      const det = fxx * fyy - fxy * fxy;
      let dx = 0;
      let dy = 0;

      if (Math.abs(det) > 1e-8) {
        // Newton step: H * [dx, dy]^T = -[gx, gy]^T
        dx = -(fyy * gx - fxy * gy) / det;
        dy = -(-fxy * gx + fxx * gy) / det;
      } else {
        // Fallback: gradient descent on ||grad||^2
        const jx = fxx * gx + fxy * gy;
        const jy = fxy * gx + fyy * gy;
        const jNorm = Math.hypot(jx, jy);
        if (jNorm < 1e-12) break;
        dx = -0.1 * (jx / jNorm);
        dy = -0.1 * (jy / jNorm);
      }

      // Clamp step size to prevent wild divergence
      const stepLen = Math.hypot(dx, dy);
      if (stepLen > 1.0) {
        dx = (dx / stepLen) * 1.0;
        dy = (dy / stepLen) * 1.0;
      }

      x += dx;
      y += dy;

      if (x < minR - 1 || x > maxR + 1 || y < minR - 1 || y > maxR + 1) break;
    }

    // Verify convergence
    if (x < minR || x > maxR || y < minR || y > maxR) continue;
    const gx = evalFx(x, y);
    const gy = evalFy(x, y);
    const z = evalFn(x, y);
    if (!Number.isFinite(gx) || !Number.isFinite(gy) || !Number.isFinite(z)) continue;
    if (Math.hypot(gx, gy) > 1e-4) continue;

    // Deduplicate
    const isDuplicate = found.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 1e-3);
    if (isDuplicate) continue;

    const fxx = evalFxx(x, y);
    const fyy = evalFyy(x, y);
    const fxy = evalFxy(x, y);
    const D = fxx * fyy - fxy * fxy;

    let type = 'inconclusive';
    let label = 'Degenerate / Inconclusive';
    if (D > 1e-5) {
      if (fxx > 0) {
        type = 'minimum';
        label = 'Local Minimum';
      } else {
        type = 'maximum';
        label = 'Local Maximum';
      }
    } else if (D < -1e-5) {
      type = 'saddle';
      label = 'Saddle Point';
    }

    found.push({
      x: snapClean(x),
      y: snapClean(y),
      z: snapClean(z),
      fxx: snapClean(fxx),
      fyy: snapClean(fyy),
      fxy: snapClean(fxy),
      D: snapClean(D),
      type,
      label,
    });
  }

  return found;
}

/**
 * Evaluate 2D Jacobian matrix for u(x,y), v(x,y) at (x0, y0).
 */
export function evaluateJacobian2D(uStr, vStr, x0, y0) {
  const uObj = compileFunction2D(uStr);
  const vObj = compileFunction2D(vStr);
  if (!uObj.ok) return { ok: false, error: `u(x,y): ${uObj.error}` };
  if (!vObj.ok) return { ok: false, error: `v(x,y): ${vObj.error}` };

  const ux = uObj.evalFx(x0, y0);
  const uy = uObj.evalFy(x0, y0);
  const vx = vObj.evalFx(x0, y0);
  const vy = vObj.evalFy(x0, y0);
  const det = ux * vy - uy * vx;

  return {
    ok: true,
    u0: uObj.evalFn(x0, y0),
    v0: vObj.evalFn(x0, y0),
    ux,
    uy,
    vx,
    vy,
    det,
    uObj,
    vObj,
  };
}
