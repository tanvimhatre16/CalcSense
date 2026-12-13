import React, { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import {
  AlertCircle,
  Compass,
  Eye,
  Layers,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import {
  compileFunction2D,
  evaluateJacobian2D,
  findCriticalPoints,
} from '../math/calculusEngine';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabusData';
import KatexMath from './KatexMath';

const PRESET_QUICK_FUNCTIONS = [
  { label: 'x³ + y³ - 3xy (Min & Saddle)', expr: 'x^3 + y^3 - 3*x*y', range: [-2.2, 2.2] },
  { label: 'x² - y² (Saddle)', expr: 'x^2 - y^2', range: [-2.5, 2.5] },
  { label: '-(x² + y²) (Max)', expr: '-(x^2 + y^2)', range: [-2.5, 2.5] },
  { label: 'sin(x)·cos(y) (Waves)', expr: 'sin(x) * cos(y)', range: [-3, 3] },
];

export default function Lab3D({ activeTopicId, onSelectTopic, onAskProfessor }) {
  const topic = TOPIC_MAP[activeTopicId] || SYLLABUS_TOPICS[8]; // default Maxima & Minima or partial
  const plotRef = useRef(null);

  const [exprInput, setExprInput] = useState(topic.defaultFn);
  const [appliedExpr, setAppliedExpr] = useState(topic.defaultFn);
  const [rangeBound, setRangeBound] = useState(topic.range?.[1] || 2.5);

  // Point (x0, y0) sliders
  const [x0, setX0] = useState(1.0);
  const [y0, setY0] = useState(1.0);

  // Increments for Total Derivative / Errors
  const [dx, setDx] = useState(0.4);
  const [dy, setDy] = useState(0.3);

  // Euler scaling t
  const [eulerT, setEulerT] = useState(1.5);

  // Composite parameter t
  const [chainT, setChainT] = useState(0.8);

  // Jacobian / Dependence expressions
  const [uExpr, setUExpr] = useState(topic.uExpr || 'x^2 - y^2');
  const [vExpr, setVExpr] = useState(topic.vExpr || '2*x*y');

  // Lagrange constraint g(x,y) = 0
  const [constraintExpr, setConstraintExpr] = useState(topic.constraintExpr || 'x + y - 2');

  // Layer toggles
  const [showXSlices, setShowXSlices] = useState(true);
  const [showYSlices, setShowYSlices] = useState(true);
  const [showTangentPlane, setShowTangentPlane] = useState(true);
  const [showCriticalPoints, setShowCriticalPoints] = useState(true);

  // Sync when topic changes from Formula Sheet "See it in 3D" or topic selector
  useEffect(() => {
    const t = TOPIC_MAP[activeTopicId];
    if (!t) return;
    setExprInput(t.defaultFn);
    setAppliedExpr(t.defaultFn);
    setRangeBound(t.range?.[1] || 2.5);
    if (t.uExpr) setUExpr(t.uExpr);
    if (t.vExpr) setVExpr(t.vExpr);
    if (t.constraintExpr) setConstraintExpr(t.constraintExpr);

    if (t.id === 'maxima-minima') {
      setX0(1);
      setY0(1);
    } else if (t.id === 'euler-theorem') {
      setX0(1);
      setY0(1);
    } else {
      setX0(0.8);
      setY0(0.6);
    }
  }, [activeTopicId]);

  const compiled = useMemo(() => compileFunction2D(appliedExpr), [appliedExpr]);

  const criticalPoints = useMemo(() => {
    if (!compiled.ok) return [];
    return findCriticalPoints(compiled, [-rangeBound, rangeBound]);
  }, [compiled, rangeBound]);

  const pointMetrics = useMemo(() => {
    if (!compiled.ok) return null;
    const z0 = compiled.evalFn(x0, y0);
    const fx = compiled.evalFx(x0, y0);
    const fy = compiled.evalFy(x0, y0);
    const fxx = compiled.evalFxx(x0, y0);
    const fyy = compiled.evalFyy(x0, y0);
    const fxy = compiled.evalFxy(x0, y0);

    // Total derivative / error metrics
    const zActual = compiled.evalFn(x0 + dx, y0 + dy);
    const dz = fx * dx + fy * dy;
    const deltaZ = zActual - z0;
    const approxError = Math.abs(deltaZ - dz);

    // Euler metrics
    const fScaled = compiled.evalFn(eulerT * x0, eulerT * y0);
    const eulerLHS = x0 * fx + y0 * fy;

    // Chain rule metrics (x = 2cos(t), y = 2sin(t))
    const cx = 1.5 * Math.cos(chainT);
    const cy = 1.5 * Math.sin(chainT);
    const dxdt = -1.5 * Math.sin(chainT);
    const dydt = 1.5 * Math.cos(chainT);
    const cz = compiled.evalFn(cx, cy);
    const cfx = compiled.evalFx(cx, cy);
    const cfy = compiled.evalFy(cx, cy);
    const dzdt = cfx * dxdt + cfy * dydt;

    return {
      z0,
      fx,
      fy,
      fxx,
      fyy,
      fxy,
      dz,
      deltaZ,
      zActual,
      approxError,
      fScaled,
      eulerLHS,
      cx,
      cy,
      cz,
      dzdt,
    };
  }, [compiled, x0, y0, dx, dy, eulerT, chainT]);

  const jacobianResult = useMemo(() => {
    if (topic.presetMode !== 'jacobian' && topic.presetMode !== 'dependence') return null;
    return evaluateJacobian2D(uExpr, vExpr, x0, y0);
  }, [topic.presetMode, uExpr, vExpr, x0, y0]);

  const constraintCompiled = useMemo(() => {
    if (topic.presetMode !== 'lagrange') return null;
    return compileFunction2D(constraintExpr);
  }, [topic.presetMode, constraintExpr]);

  // Render Plotly visualization
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;

    // Jacobian / Functional Dependence: 2D transformation grid in Plotly
    if (topic.presetMode === 'jacobian' || topic.presetMode === 'dependence') {
      if (!jacobianResult || !jacobianResult.ok) {
        Plotly.purge(el);
        return;
      }
      const { uObj, vObj } = jacobianResult;
      const traces = [];
      const lines = [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5];
      const samples = 35;

      // Grid lines of constant y mapped to (u, v)
      lines.forEach((yv, idx) => {
        const us = [];
        const vs = [];
        for (let i = 0; i <= samples; i++) {
          const xv = -1.5 + (3.0 * i) / samples;
          us.push(uObj.evalFn(xv, yv));
          vs.push(vObj.evalFn(xv, yv));
        }
        traces.push({
          type: 'scatter',
          mode: 'lines',
          x: us,
          y: vs,
          line: { color: '#38bdf8', width: 2 },
          name: idx === 0 ? 'Mapped Grid (y = const)' : undefined,
          showlegend: idx === 0,
        });
      });

      // Grid lines of constant x mapped to (u, v)
      lines.forEach((xv, idx) => {
        const us = [];
        const vs = [];
        for (let i = 0; i <= samples; i++) {
          const yv = -1.5 + (3.0 * i) / samples;
          us.push(uObj.evalFn(xv, yv));
          vs.push(vObj.evalFn(xv, yv));
        }
        traces.push({
          type: 'scatter',
          mode: 'lines',
          x: us,
          y: vs,
          line: { color: '#a78bfa', width: 2 },
          name: idx === 0 ? 'Mapped Grid (x = const)' : undefined,
          showlegend: idx === 0,
        });
      });

      // Highlight current point (u(x0,y0), v(x0,y0))
      traces.push({
        type: 'scatter',
        mode: 'markers+text',
        x: [jacobianResult.u0],
        y: [jacobianResult.v0],
        text: [`(u₀, v₀)`],
        textposition: 'top center',
        marker: { size: 11, color: '#f59e0b', line: { color: '#fff', width: 1.5 } },
        name: 'Mapped Point (x₀, y₀)',
      });

      Plotly.react(
        el,
        traces,
        {
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: '#0f172a',
          font: { color: '#e2e8f0', family: 'Inter, sans-serif' },
          margin: { l: 50, r: 20, t: 36, b: 48 },
          title: {
            text:
              topic.presetMode === 'dependence'
                ? 'Functional Dependence: 2D Grid Collapses onto 1D Curve (J = 0)'
                : 'Jacobian Mapping: (x, y) Grid Warped into (u, v) Plane',
            font: { size: 14, color: '#f8fafc' },
          },
          xaxis: { title: 'u(x, y)', gridcolor: '#1e293b', zerolinecolor: '#475569' },
          yaxis: { title: 'v(x, y)', gridcolor: '#1e293b', zerolinecolor: '#475569' },
          legend: { orientation: 'h', y: -0.18 },
        },
        { responsive: true, displaylogo: false }
      );
      return;
    }

    if (!compiled.ok) {
      Plotly.purge(el);
      return;
    }

    // Build 3D surface grid
    const N = 45;
    const minR = -rangeBound;
    const maxR = rangeBound;
    const xs = [];
    const ys = [];
    for (let i = 0; i < N; i++) {
      const v = minR + ((maxR - minR) * i) / (N - 1);
      xs.push(v);
      ys.push(v);
    }

    const zs = ys.map((yv) =>
      xs.map((xv) => {
        const val = compiled.evalFn(xv, yv);
        if (!Number.isFinite(val)) return null;
        return Math.max(-40, Math.min(40, val));
      })
    );

    const traces = [
      {
        type: 'surface',
        x: xs,
        y: ys,
        z: zs,
        colorscale: 'Viridis',
        opacity: showTangentPlane ? 0.86 : 0.96,
        showscale: true,
        colorbar: {
          title: 'z',
          thickness: 12,
          len: 0.65,
          tickfont: { color: '#cbd5e1' },
          titlefont: { color: '#cbd5e1' },
        },
        contours:
          topic.presetMode === 'surface'
            ? {
                z: {
                  show: true,
                  usecolormap: true,
                  highlightcolor: '#ffffff',
                  project: { z: true },
                },
              }
            : undefined,
        name: 'f(x, y)',
      },
    ];

    // Partial derivative slices & tangent lines at (x0, y0)
    if (pointMetrics && Number.isFinite(pointMetrics.z0)) {
      const { z0, fx, fy } = pointMetrics;

      // Selected point marker
      traces.push({
        type: 'scatter3d',
        mode: 'markers',
        x: [x0],
        y: [y0],
        z: [z0],
        marker: { size: 6, color: '#f8fafc', line: { color: '#0f172a', width: 2 } },
        name: `P(${x0.toFixed(2)}, ${y0.toFixed(2)})`,
      });

      // X-slice (y = y0)
      if (showXSlices) {
        const sliceZ = xs.map((xv) => compiled.evalFn(xv, y0));
        traces.push({
          type: 'scatter3d',
          mode: 'lines',
          x: xs,
          y: xs.map(() => y0),
          z: sliceZ,
          line: { color: '#38bdf8', width: 5 },
          name: 'x-slice (y fixed)',
        });

        // Tangent line along x
        const tanX = [Math.max(minR, x0 - 1.0), Math.min(maxR, x0 + 1.0)];
        traces.push({
          type: 'scatter3d',
          mode: 'lines',
          x: tanX,
          y: [y0, y0],
          z: tanX.map((xv) => z0 + fx * (xv - x0)),
          line: { color: '#0ea5e9', width: 6, dash: 'dash' },
          name: `Tangent x (slope ${fx.toFixed(2)})`,
        });
      }

      // Y-slice (x = x0)
      if (showYSlices) {
        const sliceZ = ys.map((yv) => compiled.evalFn(x0, yv));
        traces.push({
          type: 'scatter3d',
          mode: 'lines',
          x: ys.map(() => x0),
          y: ys,
          z: sliceZ,
          line: { color: '#f472b6', width: 5 },
          name: 'y-slice (x fixed)',
        });

        // Tangent line along y
        const tanY = [Math.max(minR, y0 - 1.0), Math.min(maxR, y0 + 1.0)];
        traces.push({
          type: 'scatter3d',
          mode: 'lines',
          x: [x0, x0],
          y: tanY,
          z: tanY.map((yv) => z0 + fy * (yv - y0)),
          line: { color: '#ec4899', width: 6, dash: 'dash' },
          name: `Tangent y (slope ${fy.toFixed(2)})`,
        });
      }

      // Tangent plane patch around (x0, y0)
      if (showTangentPlane) {
        const pSize = Math.min(1.1, rangeBound * 0.55);
        const px = [x0 - pSize, x0 + pSize];
        const py = [y0 - pSize, y0 + pSize];
        const pz = py.map((yv) =>
          px.map((xv) => z0 + fx * (xv - x0) + fy * (yv - y0))
        );
        traces.push({
          type: 'surface',
          x: px,
          y: py,
          z: pz,
          showscale: false,
          opacity: 0.48,
          colorscale: [
            [0, '#f59e0b'],
            [1, '#fbbf24'],
          ],
          name: 'Tangent Plane',
        });
      }

      // Total Derivative / Errors: compare actual point vs tangent plane point
      if (topic.presetMode === 'total' || topic.presetMode === 'errors') {
        const tx = x0 + dx;
        const ty = y0 + dy;
        const zLin = z0 + pointMetrics.dz;
        const zTrue = pointMetrics.zActual;

        traces.push({
          type: 'scatter3d',
          mode: 'markers+lines',
          x: [tx, tx],
          y: [ty, ty],
          z: [zLin, zTrue],
          marker: { size: 6, color: ['#fbbf24', '#ef4444'] },
          line: { color: '#ef4444', width: 4 },
          name: 'Linearization Error |Δz - dz|',
        });
      }

      // Euler scaling point (t*x0, t*y0)
      if (topic.presetMode === 'euler' && Number.isFinite(pointMetrics.fScaled)) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+lines',
          x: [x0, eulerT * x0],
          y: [y0, eulerT * y0],
          z: [z0, pointMetrics.fScaled],
          marker: { size: 6, color: '#22d3ee' },
          line: { color: '#22d3ee', width: 4, dash: 'dot' },
          name: `Scaled (t·x₀, t·y₀)`,
        });
      }

      // Composite chain rule curve on surface
      if (topic.presetMode === 'composite') {
        const ts = [];
        const cxs = [];
        const cys = [];
        const czs = [];
        for (let i = 0; i <= 80; i++) {
          const tv = (2 * Math.PI * i) / 80;
          const xv = 1.5 * Math.cos(tv);
          const yv = 1.5 * Math.sin(tv);
          ts.push(tv);
          cxs.push(xv);
          cys.push(yv);
          czs.push(compiled.evalFn(xv, yv));
        }
        traces.push({
          type: 'scatter3d',
          mode: 'lines',
          x: cxs,
          y: cys,
          z: czs,
          line: { color: '#22c55e', width: 6 },
          name: 'Path (x(t), y(t), z(t))',
        });
        traces.push({
          type: 'scatter3d',
          mode: 'markers',
          x: [pointMetrics.cx],
          y: [pointMetrics.cy],
          z: [pointMetrics.cz],
          marker: { size: 7, color: '#fde047' },
          name: `t = ${chainT.toFixed(2)}`,
        });
      }
    }

    // Lagrange Multipliers: sample g(x, y) = 0 curve on the surface
    if (topic.presetMode === 'lagrange' && constraintCompiled?.ok) {
      const cPtsX = [];
      const cPtsY = [];
      const cPtsZ = [];
      let bestMin = { z: Infinity, x: 0, y: 0 };

      // Sample grid & find zero-crossings of g(x,y) along x-slices
      for (let i = 0; i < 80; i++) {
        const xv = minR + ((maxR - minR) * i) / 79;
        for (let j = 0; j < 80; j++) {
          const y1 = minR + ((maxR - minR) * j) / 79;
          const y2 = minR + ((maxR - minR) * (j + 1)) / 79;
          const g1 = constraintCompiled.evalFn(xv, y1);
          const g2 = constraintCompiled.evalFn(xv, y2);
          if (Number.isFinite(g1) && Number.isFinite(g2) && g1 * g2 <= 0) {
            const frac = Math.abs(g1 - g2) > 1e-9 ? Math.abs(g1) / Math.abs(g1 - g2) : 0.5;
            const yZero = y1 + frac * (y2 - y1);
            const zVal = compiled.evalFn(xv, yZero);
            if (Number.isFinite(zVal)) {
              cPtsX.push(xv);
              cPtsY.push(yZero);
              cPtsZ.push(zVal);
              if (zVal < bestMin.z) {
                bestMin = { x: xv, y: yZero, z: zVal };
              }
            }
          }
        }
      }

      if (cPtsX.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers',
          x: cPtsX,
          y: cPtsY,
          z: cPtsZ,
          marker: { size: 3.5, color: '#38bdf8' },
          name: 'Constraint g(x,y)=0 on Surface',
        });
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          x: [bestMin.x],
          y: [bestMin.y],
          z: [bestMin.z],
          text: [`Constrained Min (${bestMin.x.toFixed(2)}, ${bestMin.y.toFixed(2)})`],
          textposition: 'top center',
          marker: { size: 7, color: '#22c55e', symbol: 'diamond' },
          name: 'Constrained Optimum',
        });
      }
    }

    // Critical points markers (computed in code!)
    if (showCriticalPoints && criticalPoints.length > 0) {
      const mins = criticalPoints.filter((p) => p.type === 'minimum');
      const maxs = criticalPoints.filter((p) => p.type === 'maximum');
      const saddles = criticalPoints.filter((p) => p.type === 'saddle');
      const others = criticalPoints.filter((p) => p.type === 'inconclusive');

      if (mins.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          x: mins.map((p) => p.x),
          y: mins.map((p) => p.y),
          z: mins.map((p) => p.z),
          text: mins.map((p) => `Min (${p.x}, ${p.y})`),
          textposition: 'top center',
          textfont: { color: '#4ade80', size: 11 },
          marker: { size: 8, color: '#22c55e', symbol: 'diamond', line: { color: '#fff', width: 1 } },
          name: 'Local Minimum',
        });
      }
      if (maxs.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          x: maxs.map((p) => p.x),
          y: maxs.map((p) => p.y),
          z: maxs.map((p) => p.z),
          text: maxs.map((p) => `Max (${p.x}, ${p.y})`),
          textposition: 'top center',
          textfont: { color: '#f87171', size: 11 },
          marker: { size: 8, color: '#ef4444', symbol: 'diamond', line: { color: '#fff', width: 1 } },
          name: 'Local Maximum',
        });
      }
      if (saddles.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          x: saddles.map((p) => p.x),
          y: saddles.map((p) => p.y),
          z: saddles.map((p) => p.z),
          text: saddles.map((p) => `Saddle (${p.x}, ${p.y})`),
          textposition: 'top center',
          textfont: { color: '#fbbf24', size: 11 },
          marker: { size: 8, color: '#f59e0b', symbol: 'cross', line: { color: '#fff', width: 1 } },
          name: 'Saddle Point',
        });
      }
      if (others.length > 0) {
        traces.push({
          type: 'scatter3d',
          mode: 'markers+text',
          x: others.map((p) => p.x),
          y: others.map((p) => p.y),
          z: others.map((p) => p.z),
          text: others.map((p) => `Crit (${p.x}, ${p.y})`),
          textposition: 'top center',
          marker: { size: 7, color: '#94a3b8' },
          name: 'Degenerate Critical Pt',
        });
      }
    }

    Plotly.react(
      el,
      traces,
      {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#e2e8f0', family: 'Inter, sans-serif' },
        margin: { l: 0, r: 0, t: 10, b: 0 },
        scene: {
          bgcolor: 'rgba(10, 15, 22, 0.88)',
          xaxis: { title: 'x', gridcolor: 'rgba(255,255,255,0.08)', zerolinecolor: '#64748b' },
          yaxis: { title: 'y', gridcolor: 'rgba(255,255,255,0.08)', zerolinecolor: '#64748b' },
          zaxis: { title: 'z = f(x, y)', gridcolor: 'rgba(255,255,255,0.08)', zerolinecolor: '#64748b' },
          camera: { eye: { x: 1.55, y: 1.55, z: 1.15 } },
        },
        legend: {
          orientation: 'h',
          y: 0.02,
          x: 0.02,
          bgcolor: 'rgba(15, 23, 42, 0.75)',
          font: { size: 11 },
        },
      },
      { responsive: true, displaylogo: false }
    );
  }, [
    compiled,
    criticalPoints,
    pointMetrics,
    jacobianResult,
    constraintCompiled,
    topic.presetMode,
    rangeBound,
    x0,
    y0,
    dx,
    dy,
    eulerT,
    chainT,
    showXSlices,
    showYSlices,
    showTangentPlane,
    showCriticalPoints,
  ]);

  const handleApplyExpr = (e) => {
    e.preventDefault();
    setAppliedExpr(exprInput);
  };

  return (
    <div className="lab-grid">
      {/* Left Controls Panel */}
      <aside className="lab-controls card">
        <div className="panel-header">
          <div className="panel-title">
            <Compass size={18} className="accent-icon" />
            <h2>3D Calculus Lab</h2>
          </div>
          <span className="badge badge-unit">{topic.unit}</span>
        </div>

        {/* Topic Visual Selector (All 10 Syllabus Topics) */}
        <div className="control-group">
          <label className="control-label">Interactive Topic Visual</label>
          <select
            className="select-input"
            value={topic.id}
            onChange={(e) => onSelectTopic(e.target.value)}
          >
            {SYLLABUS_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.unit}: {t.title}
              </option>
            ))}
          </select>
          <p className="intuition-callout">{topic.intuition}</p>
        </div>

        {/* Function f(x, y) Input */}
        {topic.presetMode !== 'jacobian' && topic.presetMode !== 'dependence' ? (
          <form onSubmit={handleApplyExpr} className="control-group">
            <label className="control-label">Surface Function f(x, y)</label>
            <div className="input-row">
              <input
                type="text"
                className="text-input mono"
                value={exprInput}
                onChange={(e) => setExprInput(e.target.value)}
                placeholder="e.g. x^3 + y^3 - 3*x*y"
              />
              <button type="submit" className="btn btn-primary">
                Plot
              </button>
            </div>
            <div className="quick-chips">
              {PRESET_QUICK_FUNCTIONS.map((p) => (
                <button
                  key={p.expr}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setExprInput(p.expr);
                    setAppliedExpr(p.expr);
                    setRangeBound(p.range[1]);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </form>
        ) : (
          <div className="control-group">
            <label className="control-label">Transformation u(x, y) & v(x, y)</label>
            <div className="stack-sm">
              <div className="input-labeled">
                <span className="mono">u =</span>
                <input
                  type="text"
                  className="text-input mono"
                  value={uExpr}
                  onChange={(e) => setUExpr(e.target.value)}
                />
              </div>
              <div className="input-labeled">
                <span className="mono">v =</span>
                <input
                  type="text"
                  className="text-input mono"
                  value={vExpr}
                  onChange={(e) => setVExpr(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Lagrange Constraint Input */}
        {topic.presetMode === 'lagrange' && (
          <div className="control-group">
            <label className="control-label">Constraint g(x, y) = 0</label>
            <input
              type="text"
              className="text-input mono"
              value={constraintExpr}
              onChange={(e) => setConstraintExpr(e.target.value)}
              placeholder="e.g. x + y - 2"
            />
          </div>
        )}

        {/* Error banner for invalid math */}
        {!compiled.ok && topic.presetMode !== 'jacobian' && topic.presetMode !== 'dependence' && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{compiled.error}</span>
          </div>
        )}
        {jacobianResult && !jacobianResult.ok && (
          <div className="error-banner">
            <AlertCircle size={16} />
            <span>{jacobianResult.error}</span>
          </div>
        )}

        {/* Point (x0, y0) Sliders */}
        <div className="control-group">
          <div className="slider-header">
            <label className="control-label">
              <Sliders size={14} /> Point (x₀, y₀)
            </label>
            <span className="mono val-pill">
              ({x0.toFixed(2)}, {y0.toFixed(2)})
            </span>
          </div>
          <div className="slider-row">
            <span className="mono">x₀</span>
            <input
              type="range"
              min={-rangeBound}
              max={rangeBound}
              step={0.05}
              value={x0}
              onChange={(e) => setX0(parseFloat(e.target.value))}
            />
          </div>
          <div className="slider-row">
            <span className="mono">y₀</span>
            <input
              type="range"
              min={-rangeBound}
              max={rangeBound}
              step={0.05}
              value={y0}
              onChange={(e) => setY0(parseFloat(e.target.value))}
            />
          </div>
        </div>

        {/* Topic-Specific Sliders */}
        {(topic.presetMode === 'total' || topic.presetMode === 'errors') && (
          <div className="control-group">
            <label className="control-label">Increments (δx, δy)</label>
            <div className="slider-row">
              <span className="mono">δx={dx.toFixed(2)}</span>
              <input
                type="range"
                min={-0.8}
                max={0.8}
                step={0.05}
                value={dx}
                onChange={(e) => setDx(parseFloat(e.target.value))}
              />
            </div>
            <div className="slider-row">
              <span className="mono">δy={dy.toFixed(2)}</span>
              <input
                type="range"
                min={-0.8}
                max={0.8}
                step={0.05}
                value={dy}
                onChange={(e) => setDy(parseFloat(e.target.value))}
              />
            </div>
          </div>
        )}

        {topic.presetMode === 'euler' && (
          <div className="control-group">
            <div className="slider-header">
              <label className="control-label">Scaling Factor t</label>
              <span className="mono val-pill">t = {eulerT.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.2}
              step={0.05}
              value={eulerT}
              onChange={(e) => setEulerT(parseFloat(e.target.value))}
            />
          </div>
        )}

        {topic.presetMode === 'composite' && (
          <div className="control-group">
            <div className="slider-header">
              <label className="control-label">Path Parameter t</label>
              <span className="mono val-pill">t = {chainT.toFixed(2)} rad</span>
            </div>
            <input
              type="range"
              min={0}
              max={6.28}
              step={0.05}
              value={chainT}
              onChange={(e) => setChainT(parseFloat(e.target.value))}
            />
          </div>
        )}

        {/* Visual Layer Toggles */}
        {topic.presetMode !== 'jacobian' && topic.presetMode !== 'dependence' && (
          <div className="control-group">
            <label className="control-label">
              <Layers size={14} /> Visual Layers
            </label>
            <div className="toggle-grid">
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={showXSlices}
                  onChange={(e) => setShowXSlices(e.target.checked)}
                />
                <span>x-Slice & Tangent</span>
              </label>
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={showYSlices}
                  onChange={(e) => setShowYSlices(e.target.checked)}
                />
                <span>y-Slice & Tangent</span>
              </label>
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={showTangentPlane}
                  onChange={(e) => setShowTangentPlane(e.target.checked)}
                />
                <span>Tangent Plane</span>
              </label>
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={showCriticalPoints}
                  onChange={(e) => setShowCriticalPoints(e.target.checked)}
                />
                <span>Critical Points</span>
              </label>
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-secondary full-width"
          onClick={() => onAskProfessor(topic.title)}
        >
          <Sparkles size={16} /> Ask Professor Why about this
        </button>
      </aside>

      {/* Main 3D Viewport + Computed Analysis */}
      <div className="lab-main">
        <div className="plot-card card">
          <div className="plot-toolbar">
            <span className="mono text-muted">
              Drag to rotate • Scroll to zoom • Hover for exact coordinates
            </span>
            <button
              type="button"
              className="btn-icon"
              title="Reset Point"
              onClick={() => {
                setX0(1);
                setY0(1);
              }}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div ref={plotRef} className="plotly-container" />
        </div>

        {/* Computed Calculus Readout (100% Code, Zero AI) */}
        <div className="analysis-grid">
          {topic.presetMode === 'jacobian' || topic.presetMode === 'dependence' ? (
            jacobianResult?.ok && (
              <div className="card analysis-card">
                <h3>Jacobian Matrix at ({x0.toFixed(2)}, {y0.toFixed(2)})</h3>
                <div className="metrics-row">
                  <div className="metric-box">
                    <span className="metric-label">uₓ, uᵧ</span>
                    <span className="metric-value mono">
                      {jacobianResult.ux.toFixed(3)}, {jacobianResult.uy.toFixed(3)}
                    </span>
                  </div>
                  <div className="metric-box">
                    <span className="metric-label">vₓ, vᵧ</span>
                    <span className="metric-value mono">
                      {jacobianResult.vx.toFixed(3)}, {jacobianResult.vy.toFixed(3)}
                    </span>
                  </div>
                  <div className="metric-box highlight">
                    <span className="metric-label">Jacobian J = uₓvᵧ − uᵧvₓ</span>
                    <span className="metric-value mono">
                      {Math.abs(jacobianResult.det) < 1e-6 ? '0 (Dependent!)' : jacobianResult.det.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            )
          ) : (
            compiled.ok &&
            pointMetrics && (
              <>
                <div className="card analysis-card">
                  <h3>Live Derivatives at ({x0.toFixed(2)}, {y0.toFixed(2)})</h3>
                  <div className="symbolic-row">
                    <span>
                      <KatexMath latex={`f_x = ${compiled.fxExpr}`} />
                    </span>
                    <span>
                      <KatexMath latex={`f_y = ${compiled.fyExpr}`} />
                    </span>
                  </div>
                  <div className="metrics-row">
                    <div className="metric-box">
                      <span className="metric-label">z₀ = f(x₀, y₀)</span>
                      <span className="metric-value mono">{pointMetrics.z0.toFixed(4)}</span>
                    </div>
                    <div className="metric-box">
                      <span className="metric-label">∂f/∂x (East slope)</span>
                      <span className="metric-value mono">{pointMetrics.fx.toFixed(4)}</span>
                    </div>
                    <div className="metric-box">
                      <span className="metric-label">∂f/∂y (North slope)</span>
                      <span className="metric-value mono">{pointMetrics.fy.toFixed(4)}</span>
                    </div>
                  </div>

                  {(topic.presetMode === 'total' || topic.presetMode === 'errors') && (
                    <div className="metrics-row mt-sm">
                      <div className="metric-box">
                        <span className="metric-label">Linear dz</span>
                        <span className="metric-value mono">{pointMetrics.dz.toFixed(4)}</span>
                      </div>
                      <div className="metric-box">
                        <span className="metric-label">Actual Δz</span>
                        <span className="metric-value mono">{pointMetrics.deltaZ.toFixed(4)}</span>
                      </div>
                      <div className="metric-box highlight">
                        <span className="metric-label">Error |Δz − dz|</span>
                        <span className="metric-value mono">{pointMetrics.approxError.toFixed(4)}</span>
                      </div>
                    </div>
                  )}

                  {topic.presetMode === 'euler' && (
                    <div className="metrics-row mt-sm">
                      <div className="metric-box">
                        <span className="metric-label">x·fₓ + y·fᵧ</span>
                        <span className="metric-value mono">{pointMetrics.eulerLHS.toFixed(4)}</span>
                      </div>
                      <div className="metric-box highlight">
                        <span className="metric-label">f(t·x₀, t·y₀) / f(x₀, y₀)</span>
                        <span className="metric-value mono">
                          {Math.abs(pointMetrics.z0) > 1e-6
                            ? (pointMetrics.fScaled / pointMetrics.z0).toFixed(4)
                            : 'N/A'}
                        </span>
                      </div>
                    </div>
                  )}

                  {topic.presetMode === 'composite' && (
                    <div className="metrics-row mt-sm">
                      <div className="metric-box">
                        <span className="metric-label">Path (x(t), y(t))</span>
                        <span className="metric-value mono">
                          ({pointMetrics.cx.toFixed(2)}, {pointMetrics.cy.toFixed(2)})
                        </span>
                      </div>
                      <div className="metric-box highlight">
                        <span className="metric-label">dz/dt = fₓx' + fᵧy'</span>
                        <span className="metric-value mono">{pointMetrics.dzdt.toFixed(4)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Critical Points Table */}
                <div className="card analysis-card">
                  <div className="card-header-inline">
                    <h3>
                      <Eye size={16} /> Critical Points (Computed via Hessian)
                    </h3>
                    <span className="mono text-muted">Domain [{-rangeBound}, {rangeBound}]²</span>
                  </div>
                  {criticalPoints.length === 0 ? (
                    <p className="text-muted">No stationary points found in this domain.</p>
                  ) : (
                    <div className="crit-table-wrap">
                      <table className="crit-table">
                        <thead>
                          <tr>
                            <th>Point (x, y)</th>
                            <th>z</th>
                            <th>D = rt − s²</th>
                            <th>Classification</th>
                          </tr>
                        </thead>
                        <tbody>
                          {criticalPoints.map((pt, idx) => (
                            <tr
                              key={idx}
                              className="crit-row"
                              onClick={() => {
                                setX0(pt.x);
                                setY0(pt.y);
                              }}
                              title="Click to snap (x₀, y₀) here"
                            >
                              <td className="mono">({pt.x}, {pt.y})</td>
                              <td className="mono">{pt.z}</td>
                              <td className="mono">{pt.D}</td>
                              <td>
                                <span className={`pill pill-${pt.type}`}>{pt.label}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
