import React from 'react';
import {
  Award,
  Box,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  MinusCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';

export default function ReportCard({
  report,
  onRetake,
  onSeeIn3D,
  onAskProfessor,
  onOpenPassport,
}) {
  if (!report) {
    return (
      <div className="card empty-state">
        <ClipboardCheck size={36} className="accent-icon" />
        <h3>No Report Card Yet</h3>
        <p className="text-muted">
          Complete a Reteach session by explaining any Unit 2 or Unit 3 topic in your own words to
          generate your personalized Report Card.
        </p>
        <button type="button" className="btn btn-primary" onClick={onRetake}>
          Go to Reteach Mode
        </button>
      </div>
    );
  }

  const dims = [
    { key: 'conceptAccuracy', label: 'Concept Accuracy' },
    { key: 'reasoning', label: 'Reasoning (Why it works)' },
    { key: 'application', label: 'Application' },
    { key: 'clarity', label: 'Clarity' },
  ];

  const stamped = report.totalScore >= 75;

  return (
    <div className="report-wrap">
      <div className="card report-hero">
        <div className="report-hero-left">
          <span className="badge badge-unit">{report.unit}</span>
          <h2>{report.topicTitle}</h2>
          <p className="text-muted">
            Evaluated on {new Date(report.timestamp).toLocaleString()}
          </p>
        </div>

        <div className="report-score-box">
          <div className="score-ring">
            <span className="score-big mono">{report.totalScore}</span>
            <span className="score-denom mono">/100</span>
          </div>
          {stamped ? (
            <span className="stamp-badge stamp-earned">
              <Award size={16} /> Topic Stamp Earned (75+)
            </span>
          ) : (
            <span className="stamp-badge stamp-pending">
              Score 75+ to earn Passport Stamp
            </span>
          )}
        </div>
      </div>

      {/* 4 Dimension Bars */}
      <div className="card">
        <h3>Score Breakdown</h3>
        <div className="dims-grid">
          {dims.map((d) => {
            const val = report.scores?.[d.key] ?? 0;
            const pct = Math.round((val / 25) * 100);
            return (
              <div key={d.key} className="dim-item">
                <div className="dim-head">
                  <span>{d.label}</span>
                  <span className="mono">{val} / 25</span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${val >= 19 ? 'fill-good' : val >= 12 ? 'fill-mid' : 'fill-low'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Correct / Missing / Wrong */}
      <div className="feedback-grid">
        <div className="card feedback-card fb-correct">
          <h4>
            <CheckCircle2 size={17} /> What Was Correct
          </h4>
          {report.correct?.length ? (
            <ul>
              {report.correct.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No clear strengths identified yet.</p>
          )}
        </div>

        <div className="card feedback-card fb-missing">
          <h4>
            <MinusCircle size={17} /> What Was Missing
          </h4>
          {report.missing?.length ? (
            <ul>
              {report.missing.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Nothing major missing!</p>
          )}
        </div>

        <div className="card feedback-card fb-wrong">
          <h4>
            <XCircle size={17} /> What Was Wrong
          </h4>
          {report.wrong?.length ? (
            <ul>
              {report.wrong.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">No factual errors detected.</p>
          )}
        </div>
      </div>

      {/* Follow-up "Why" Question & What to Revise Next */}
      <div className="feedback-grid-2">
        <div className="card">
          <h4>
            <HelpCircle size={17} className="accent-icon" /> Follow-up "Why" Question
          </h4>
          <p className="followup-text">{report.followUpQuestion}</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              onAskProfessor(`${report.topicTitle} — ${report.followUpQuestion}`)
            }
          >
            <Sparkles size={15} /> Discuss with Professor Why
          </button>
        </div>

        <div className="card">
          <h4>What to Revise Next</h4>
          <p>{report.reviseNext}</p>
          <div className="report-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSeeIn3D(report.topicId)}
            >
              <Box size={15} /> See {report.topicTitle} in 3D
            </button>
            <button type="button" className="btn btn-secondary" onClick={onRetake}>
              <RotateCcw size={15} /> Try Reteach Again
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenPassport}>
              <Award size={15} /> View Passport
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
