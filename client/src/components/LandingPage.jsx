import React, { useEffect, useRef } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  BrainCircuit,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import { SYLLABUS_TOPICS } from '../data/syllabusData';

function MiniSaddleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let angle = 0.5;

    const draw = () => {
      angle += 0.012;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.55;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      const project = (x, y, z) => {
        const rx = x * cosA - y * sinA;
        const ry = x * sinA + y * cosA;
        const py = ry * cosT - z * sinT;
        return [w / 2 + rx * 28, h / 2 + py * 24];
      };

      const steps = 10;
      const min = -1.4;
      const max = 1.4;

      ctx.lineWidth = 1.2;
      for (let i = 0; i <= steps; i++) {
        const u = min + ((max - min) * i) / steps;
        ctx.beginPath();
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(56, 189, 248, 0.75)';
        for (let j = 0; j <= steps; j++) {
          const v = min + ((max - min) * j) / steps;
          const z = 0.45 * (u * u - v * v);
          const [px, py] = project(u, v, z);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        for (let j = 0; j <= steps; j++) {
          const v = min + ((max - min) * j) / steps;
          const z = 0.45 * (v * v - u * u);
          const [px, py] = project(v, u, z);
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      const [sx, sy] = project(0, 0, 0);
      ctx.beginPath();
      ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} width={132} height={96} className="studio-mini-canvas" />;
}

const FEATURES = [
  {
    id: 'lab',
    icon: Box,
    accent: 'accent-amber',
    title: '3D Calculus Lab',
    desc: 'Rotate & zoom any f(x, y), drag partial slices, inspect tangent planes, and detect maxima, minima & saddles in code.',
  },
  {
    id: 'formulas',
    icon: BookOpen,
    accent: 'accent-cyan',
    title: 'Formula Sheet',
    desc: 'Searchable Unit 2 & Unit 3 formulas with plain-English meaning, when to use them, and "See it in 3D" links.',
  },
  {
    id: 'professor',
    icon: Sparkles,
    accent: 'accent-purple',
    title: 'Professor Why',
    desc: 'Intuition-first Socratic tutor that explains the geometry first and asks a guiding question before revealing solutions.',
  },
  {
    id: 'reteach',
    icon: BrainCircuit,
    accent: 'accent-indigo',
    title: 'Reteach Mode',
    desc: 'Explain any topic in your own words. Scored /100 across 4 rubrics — pure formula memorisation scores low.',
  },
  {
    id: 'report',
    icon: ClipboardCheck,
    accent: 'accent-rose',
    title: 'Report Card',
    desc: 'Detailed breakdown of Concept Accuracy, Reasoning, Application, and Clarity, plus what was missing or wrong.',
  },
  {
    id: 'passport',
    icon: Award,
    accent: 'accent-emerald',
    title: 'Student Passport',
    desc: 'Track your score trajectory, strengths, weak areas, report history, and earn a Stamp for every topic scored 75+.',
  },
];

export default function LandingPage({ onNavigate, onOpenTopicIn3D }) {
  const unit2 = SYLLABUS_TOPICS.filter((t) => t.unit === 'Unit 2');
  const unit3 = SYLLABUS_TOPICS.filter((t) => t.unit === 'Unit 3');

  return (
    <div className="studio-landing">
      {/* First-fold Hero with Light-Trails Background */}
      <section className="studio-hero-fold">
        <div className="studio-bg-wrap" aria-hidden="true">
          <img src="/hero-bg.jpg" alt="" className="studio-bg-img" />
          <div className="studio-bg-vignette" />
        </div>

        {/* Top Centered Dark Glass Pill Bar */}
        <header className="studio-pill-bar">
          <div className="studio-brand" onClick={() => onNavigate('landing')}>
            <span className="studio-brand-mark">∇f</span>
            <span className="studio-brand-name">CALCSENSE</span>
          </div>

          <nav className="studio-nav-links">
            <button type="button" onClick={() => onNavigate('lab')}>3D Lab</button>
            <button type="button" onClick={() => onNavigate('formulas')}>Formulas</button>
            <button type="button" onClick={() => onNavigate('professor')}>Prof. Why</button>
            <button type="button" onClick={() => onNavigate('reteach')}>Reteach</button>
            <button type="button" onClick={() => onNavigate('passport')}>Passport</button>
          </nav>

          <button
            type="button"
            className="studio-pill-cta"
            onClick={() => onNavigate('lab')}
          >
            Open 3D Lab <ArrowRight size={14} />
          </button>
        </header>

        {/* Bottom Split: Giant Bold Left Headline + Right Studio Status Card */}
        <div className="studio-hero-bottom">
          <div className="studio-headline-wrap">
            <h1 className="studio-headline">
              Don&apos;t
              <br />
              memorise,
              <br />
              <span className="studio-headline-accent">understand.</span>
            </h1>
          </div>

          <button
            type="button"
            className="studio-status-card"
            onClick={() => onOpenTopicIn3D('maxima-minima')}
          >
            <div className="studio-status-copy">
              <span className="studio-status-label">CALCULUS STUDIO</span>
              <p className="studio-status-text">
                Unit 2 &amp; 3 Live
                <br />
                3D Lab ready.
              </p>
              <span className="studio-status-link">
                Launch 3D Lab <ArrowRight size={13} />
              </span>
            </div>
            <MiniSaddleCanvas />
          </button>
        </div>
      </section>

      {/* Organised Modules & Syllabus Below Fold */}
      <div className="studio-below-fold">
        <section className="org-section">
          <div className="org-section-head">
            <h2>Everything You Need to Master Unit 2 &amp; Unit 3</h2>
            <p className="text-muted">Click any module below to jump straight in.</p>
          </div>
          <div className="org-features-grid">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  type="button"
                  className="org-feature-card glass-panel"
                  onClick={() => onNavigate(f.id)}
                >
                  <div className={`org-feat-icon ${f.accent}`}>
                    <Icon size={20} />
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="org-section">
          <div className="org-section-head">
            <h2>Interactive Syllabus Map</h2>
            <p className="text-muted">
              Every topic has its own live 3D visual, formula breakdown, and Reteach rubric.
            </p>
          </div>
          <div className="org-syllabus-grid">
            <div className="card org-unit-card glass-panel">
              <span className="badge badge-unit">UNIT 2</span>
              <h3>Partial Differentiation &amp; Applications</h3>
              <div className="org-topic-list">
                {unit2.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="org-topic-btn"
                    onClick={() => onOpenTopicIn3D(t.id)}
                  >
                    <span>{t.title}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            </div>

            <div className="card org-unit-card glass-panel">
              <span className="badge badge-unit">UNIT 3</span>
              <h3>Jacobians, Errors &amp; Optimization</h3>
              <div className="org-topic-list">
                {unit3.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="org-topic-btn"
                    onClick={() => onOpenTopicIn3D(t.id)}
                  >
                    <span>{t.title}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
