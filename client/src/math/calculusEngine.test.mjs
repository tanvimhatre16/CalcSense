import assert from 'node:assert/strict';
import { compileFunction2D, findCriticalPoints, evaluateJacobian2D } from './calculusEngine.js';

// Test 1: Mandatory critical points test for f(x,y) = x^3 + y^3 - 3*x*y
const fn = compileFunction2D('x^3 + y^3 - 3*x*y');
assert.equal(fn.ok, true, 'x^3 + y^3 - 3*x*y should compile');

const crits = findCriticalPoints(fn, [-2.2, 2.2]);
console.log('Critical points for x^3 + y^3 - 3*x*y:', crits);

const minPt = crits.find((p) => p.x === 1 && p.y === 1);
const saddlePt = crits.find((p) => p.x === 0 && p.y === 0);

assert.ok(minPt, 'Must find critical point at (1, 1)');
assert.equal(minPt.type, 'minimum', '(1, 1) must be classified as minimum');

assert.ok(saddlePt, 'Must find critical point at (0, 0)');
assert.equal(saddlePt.type, 'saddle', '(0, 0) must be classified as saddle');

// Test 2: Invalid expression handling
const bad = compileFunction2D('x^3 + * y');
assert.equal(bad.ok, false, 'Invalid expression must fail gracefully');
assert.ok(bad.error.length > 0, 'Invalid expression must return clear error message');

// Test 3: Functional dependence Jacobian === 0
const jac = evaluateJacobian2D('x + y', 'x^2 + 2*x*y + y^2', 1.2, -0.4);
assert.equal(jac.ok, true);
assert.ok(Math.abs(jac.det) < 1e-8, 'Jacobian of functionally dependent functions must be 0');

console.log('ALL MATH ENGINE TESTS PASSED!');
