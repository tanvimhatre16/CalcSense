import React, { useMemo, useState } from 'react';
import { BookOpen, Box, Search, Sparkles } from 'lucide-react';
import { SYLLABUS_TOPICS } from '../data/syllabusData';
import KatexMath from './KatexMath';

export default function FormulaSheet({ onSeeIn3D, onAskProfessor }) {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState('ALL');

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SYLLABUS_TOPICS.filter((topic) => {
      if (unitFilter !== 'ALL' && topic.unit !== unitFilter) return false;
      if (!q) return true;
      const inTopic =
        topic.title.toLowerCase().includes(q) ||
        topic.intuition.toLowerCase().includes(q);
      const inFormulas = topic.formulas.some(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.meaning.toLowerCase().includes(q) ||
          f.whenToUse.toLowerCase().includes(q)
      );
      return inTopic || inFormulas;
    }).map((topic) => {
      if (!q) return topic;
      const matchingFormulas = topic.formulas.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.meaning.toLowerCase().includes(q) ||
          f.whenToUse.toLowerCase().includes(q) ||
          topic.title.toLowerCase().includes(q)
      );
      return {
        ...topic,
        formulas: matchingFormulas.length > 0 ? matchingFormulas : topic.formulas,
      };
    });
  }, [query, unitFilter]);

  return (
    <div className="formula-page">
      <div className="card formula-toolbar">
        <div className="formula-header">
          <div>
            <h2>
              <BookOpen size={20} className="accent-icon" /> Engineering Calculus Formula Sheet
            </h2>
            <p className="text-muted">
              Every formula paired with plain-English intuition, when to use it, and a live 3D visual.
            </p>
          </div>
          <div className="unit-tabs">
            {['ALL', 'Unit 2', 'Unit 3'].map((u) => (
              <button
                key={u}
                type="button"
                className={`chip ${unitFilter === u ? 'chip-active' : ''}`}
                onClick={() => setUnitFilter(u)}
              >
                {u === 'ALL' ? 'All Units' : u}
              </button>
            ))}
          </div>
        </div>

        <div className="search-box">
          <Search size={16} className="text-muted" />
          <input
            type="text"
            className="search-input"
            placeholder="Search formulas, e.g. Jacobian, saddle, Euler, Lagrange, tangent plane..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="card empty-state">
          <p>No formulas matched "{query}". Try searching "Jacobian", "Euler", or "Lagrange".</p>
        </div>
      ) : (
        <div className="topics-list">
          {filteredTopics.map((topic) => (
            <section key={topic.id} className="card topic-section">
              <div className="topic-section-head">
                <div>
                  <span className="badge badge-unit">{topic.unit}</span>
                  <h3>{topic.title}</h3>
                  <p className="text-muted">{topic.intuition}</p>
                </div>
                <div className="topic-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => onSeeIn3D(topic.id)}
                  >
                    <Box size={16} /> See it in 3D
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onAskProfessor(topic.title)}
                  >
                    <Sparkles size={16} /> Ask Prof. Why
                  </button>
                </div>
              </div>

              <div className="formula-cards">
                {topic.formulas.map((f) => (
                  <div key={f.id} className="formula-card">
                    <div className="formula-card-top">
                      <h4>{f.name}</h4>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onSeeIn3D(topic.id)}
                      >
                        <Box size={14} /> See it in 3D →
                      </button>
                    </div>
                    <div className="katex-box">
                      <KatexMath latex={f.latex} displayMode />
                    </div>
                    <div className="formula-details">
                      <div>
                        <span className="detail-label">Plain-words meaning</span>
                        <p>{f.meaning}</p>
                      </div>
                      <div>
                        <span className="detail-label">When to use it</span>
                        <p>{f.whenToUse}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
