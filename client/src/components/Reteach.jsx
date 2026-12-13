import React, { useState } from 'react';
import { AlertTriangle, BrainCircuit, Send, Sparkles } from 'lucide-react';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabusData';

export default function Reteach({ onReportGenerated, onAskProfessor }) {
  const [topicId, setTopicId] = useState(SYLLABUS_TOPICS[1].id);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const topic = TOPIC_MAP[topicId] || SYLLABUS_TOPICS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = explanation.trim();
    if (trimmed.length < 12) {
      setError('Please write at least 12 characters explaining the concept in your own words.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/reteach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: topic.id,
          topicTitle: topic.title,
          explanation: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Evaluation failed (${res.status})`);
      }

      const report = {
        id: `rep-${Date.now()}`,
        timestamp: new Date().toISOString(),
        topicId: topic.id,
        topicTitle: topic.title,
        unit: topic.unit,
        explanation: trimmed,
        ...data,
      };
      onReportGenerated(report);
    } catch (err) {
      setError(
        err.message ||
          'Could not evaluate your explanation. Make sure the backend server is running and GEMINI_API_KEY is set.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reteach-wrap">
      <div className="card reteach-card">
        <div className="panel-header">
          <div className="panel-title">
            <BrainCircuit size={20} className="accent-icon" />
            <h2>Reteach Mode (Feynman Technique)</h2>
          </div>
          <span className="badge badge-unit">{topic.unit}</span>
        </div>
        <p className="text-muted">
          Explain a topic in your own plain words as if teaching a classmate. You’ll be scored out of
          100 across Concept Accuracy, Reasoning, Application, and Clarity (25 each).{' '}
          <strong>Warning:</strong> merely reciting a formula without explaining what it means scores low!
        </p>

        <form onSubmit={handleSubmit} className="stack-md">
          <div className="control-group">
            <label className="control-label">Choose Topic to Teach</label>
            <select
              className="select-input"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
            >
              {SYLLABUS_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.unit}: {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label className="control-label">
              Your Explanation (Why does it work, what does it mean visually, and when is it used?)
            </label>
            <textarea
              className="textarea-input"
              rows={7}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder={`Explain "${topic.title}" in your own words without copy-pasting formulas...`}
              disabled={loading}
            />
            <div className="char-count mono text-muted">
              {explanation.trim().length} characters
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="reteach-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={16} />
              {loading ? 'Grading Explanation...' : 'Submit & Generate Report Card'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onAskProfessor(topic.title)}
            >
              <Sparkles size={16} /> Need a hint from Prof. Why?
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
