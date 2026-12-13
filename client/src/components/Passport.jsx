import React, { useMemo, useState } from 'react';
import { Award, Check, Edit3, History, TrendingUp, User } from 'lucide-react';
import { SYLLABUS_TOPICS } from '../data/syllabusData';

export default function Passport({
  studentName,
  onChangeName,
  reports,
  onSelectReport,
  onGoReteach,
}) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(studentName);

  const stats = useMemo(() => {
    const bestByTopic = {};
    for (const r of reports) {
      const prev = bestByTopic[r.topicId];
      if (!prev || r.totalScore > prev.totalScore) {
        bestByTopic[r.topicId] = r;
      }
    }

    const stampedTopics = SYLLABUS_TOPICS.filter(
      (t) => (bestByTopic[t.id]?.totalScore ?? 0) >= 75
    );
    const weakTopics = SYLLABUS_TOPICS.filter((t) => {
      const best = bestByTopic[t.id];
      return best && best.totalScore < 75;
    });

    const avgScore =
      reports.length > 0
        ? Math.round(reports.reduce((acc, r) => acc + r.totalScore, 0) / reports.length)
        : 0;

    return { bestByTopic, stampedTopics, weakTopics, avgScore };
  }, [reports]);

  const saveName = (e) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Engineering Student';
    onChangeName(cleaned);
    setDraftName(cleaned);
    setEditingName(false);
  };

  // Simple responsive SVG progress chart for recent attempts
  const chartPoints = useMemo(() => {
    const recent = [...reports].reverse().slice(-12);
    if (recent.length === 0) return [];
    const w = 520;
    const h = 140;
    const pad = 24;
    return recent.map((r, i) => {
      const x =
        recent.length === 1
          ? w / 2
          : pad + (i * (w - 2 * pad)) / (recent.length - 1);
      const y = h - pad - ((r.totalScore / 100) * (h - 2 * pad));
      return { x, y, score: r.totalScore, title: r.topicTitle };
    });
  }, [reports]);

  return (
    <div className="passport-wrap">
      {/* Header Card */}
      <div className="card passport-header">
        <div className="passport-identity">
          <div className="avatar-circle">
            <User size={26} />
          </div>
          <div>
            <span className="detail-label">Student Passport</span>
            {editingName ? (
              <form onSubmit={saveName} className="name-edit-row">
                <input
                  type="text"
                  className="text-input"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn btn-primary">
                  <Check size={15} /> Save
                </button>
              </form>
            ) : (
              <div className="name-display-row">
                <h2>{studentName}</h2>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={() => {
                    setDraftName(studentName);
                    setEditingName(true);
                  }}
                  title="Edit Name"
                >
                  <Edit3 size={15} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="passport-kpis">
          <div className="kpi-box">
            <span className="kpi-val mono">
              {stats.stampedTopics.length}/{SYLLABUS_TOPICS.length}
            </span>
            <span className="kpi-label">Stamps Earned</span>
          </div>
          <div className="kpi-box">
            <span className="kpi-val mono">{reports.length}</span>
            <span className="kpi-label">Reteach Attempts</span>
          </div>
          <div className="kpi-box">
            <span className="kpi-val mono">{stats.avgScore}%</span>
            <span className="kpi-label">Average Score</span>
          </div>
        </div>
      </div>

      {/* Progress Chart & Strengths/Weak Areas */}
      <div className="passport-mid-grid">
        <div className="card">
          <h3>
            <TrendingUp size={17} className="accent-icon" /> Progress Over Time
          </h3>
          {chartPoints.length === 0 ? (
            <div className="chart-empty">
              <p className="text-muted">Complete a Reteach session to plot your score trajectory.</p>
              <button type="button" className="btn btn-primary" onClick={onGoReteach}>
                Start First Reteach
              </button>
            </div>
          ) : (
            <svg viewBox="0 0 520 150" className="progress-svg">
              {/* 75% Stamp Threshold Line */}
              <line
                x1="20"
                y1={140 - 24 - 0.75 * (140 - 48)}
                x2="500"
                y2={140 - 24 - 0.75 * (140 - 48)}
                stroke="#22c55e"
                strokeDasharray="4 4"
                strokeOpacity="0.6"
              />
              <text
                x="24"
                y={140 - 24 - 0.75 * (140 - 48) - 5}
                fill="#4ade80"
                fontSize="10"
              >
                Stamp Line (75)
              </text>
              {chartPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  points={chartPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                />
              )}
              {chartPoints.map((p, i) => (
                <g key={i}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill={p.score >= 75 ? '#22c55e' : '#f59e0b'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <text
                    x={p.x}
                    y={p.y - 9}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="10"
                  >
                    {p.score}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>

        <div className="card">
          <h3>Strengths & Weak Areas</h3>
          <div className="sw-block">
            <span className="detail-label">Strengths (Stamped 75+)</span>
            {stats.stampedTopics.length === 0 ? (
              <p className="text-muted">None yet — score 75+ in Reteach to earn a stamp!</p>
            ) : (
              <div className="pill-wrap">
                {stats.stampedTopics.map((t) => (
                  <span key={t.id} className="pill pill-minimum">
                    {t.shortTitle} ({stats.bestByTopic[t.id].totalScore})
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="sw-block mt-sm">
            <span className="detail-label">Needs Revision (&lt; 75)</span>
            {stats.weakTopics.length === 0 ? (
              <p className="text-muted">No weak areas recorded yet.</p>
            ) : (
              <div className="pill-wrap">
                {stats.weakTopics.map((t) => (
                  <span key={t.id} className="pill pill-saddle">
                    {t.shortTitle} ({stats.bestByTopic[t.id].totalScore})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Topic Scorecard & Stamps */}
      <div className="card">
        <h3>
          <Award size={18} className="accent-icon" /> Syllabus Scorecard & Stamps (Unit 2 & Unit 3)
        </h3>
        <div className="stamps-grid">
          {SYLLABUS_TOPICS.map((t) => {
            const best = stats.bestByTopic[t.id];
            const score = best ? best.totalScore : null;
            const stamped = score !== null && score >= 75;
            return (
              <div
                key={t.id}
                className={`stamp-card ${stamped ? 'stamp-card-earned' : ''}`}
              >
                <div className="stamp-card-top">
                  <span className="badge badge-unit">{t.unit}</span>
                  {stamped ? (
                    <span className="stamp-seal">STAMPED ✓</span>
                  ) : (
                    <span className="stamp-unearned">Locked</span>
                  )}
                </div>
                <h4>{t.title}</h4>
                <div className="stamp-score mono">
                  {score !== null ? `Best: ${score}/100` : 'Not attempted'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Report History */}
      <div className="card">
        <h3>
          <History size={18} className="accent-icon" /> Report History
        </h3>
        {reports.length === 0 ? (
          <p className="text-muted">Your past Report Cards will appear here.</p>
        ) : (
          <div className="history-list">
            {reports.map((r) => (
              <button
                key={r.id}
                type="button"
                className="history-row"
                onClick={() => onSelectReport(r)}
              >
                <div>
                  <strong>{r.topicTitle}</strong>
                  <span className="text-muted history-date">
                    {' '}
                    • {new Date(r.timestamp).toLocaleString()}
                  </span>
                </div>
                <span className={`pill ${r.totalScore >= 75 ? 'pill-minimum' : 'pill-saddle'}`}>
                  {r.totalScore}/100
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
