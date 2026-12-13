import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Send, Sparkles, Trash2 } from 'lucide-react';
import { SYLLABUS_TOPICS } from '../data/syllabusData';

const STARTER_PROMPTS = [
  'Why do we need partial derivatives instead of ordinary derivatives?',
  'What does a saddle point actually mean geometrically?',
  'Why is the Jacobian zero when two functions are dependent?',
  'How do Lagrange multipliers work intuitively?',
];

export default function ProfessorWhy({ initialTopic = '', onClearInitialTopic }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hello! I'm Professor Why. Ask me any doubt from Unit 2 or Unit 3. I'll always start with the intuition behind the idea—and ask you a guiding question—before we jump into formulas.",
    },
  ]);
  const [input, setInput] = useState('');
  const [topicContext, setTopicContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (initialTopic) {
      setTopicContext(initialTopic);
      setInput(`Can you help me understand the intuition behind ${initialTopic}?`);
      if (onClearInitialTopic) onClearInitialTopic();
    }
  }, [initialTopic, onClearInitialTopic]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError('');
    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/professor-why', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages,
          topicContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Server error (${res.status})`);
      }
      setMessages([...nextMessages, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(
        err.message ||
          'Could not reach Professor Why. Make sure the backend server is running and GEMINI_API_KEY is set.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="prof-layout">
      <aside className="card prof-sidebar">
        <div className="panel-title">
          <Sparkles size={18} className="accent-icon" />
          <h2>Professor Why</h2>
        </div>
        <p className="text-muted">
          Intuition before formulas. Guiding questions before full answers. Strictly Unit 2 & Unit 3.
        </p>

        <div className="control-group">
          <label className="control-label">Focus Topic (Optional)</label>
          <select
            className="select-input"
            value={topicContext}
            onChange={(e) => setTopicContext(e.target.value)}
          >
            <option value="">All Syllabus Topics</option>
            {SYLLABUS_TOPICS.map((t) => (
              <option key={t.id} value={t.title}>
                {t.unit}: {t.title}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label className="control-label">Try Asking</label>
          <div className="starter-list">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="starter-btn"
                onClick={() => sendMessage(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary full-width"
          onClick={() => {
            setMessages([
              {
                role: 'assistant',
                content:
                  "Fresh slate! What concept from Unit 2 or Unit 3 would you like to build intuition for?",
              },
            ]);
            setError('');
          }}
        >
          <Trash2 size={15} /> Clear Chat
        </button>
      </aside>

      <section className="card prof-chat">
        <div className="chat-messages">
          {messages.map((m, idx) => (
            <div key={idx} className={`chat-bubble chat-${m.role}`}>
              <div className="chat-role">
                {m.role === 'user' ? 'You' : 'Professor Why'}
              </div>
              <div className="chat-text">{m.content}</div>
            </div>
          ))}
          {loading && (
            <div className="chat-bubble chat-assistant">
              <div className="chat-role">Professor Why</div>
              <div className="chat-text typing">Thinking of the best intuition...</div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="error-banner">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <input
            type="text"
            className="text-input"
            placeholder="Ask a doubt (e.g. Why does Euler's theorem hold for homogeneous functions?)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
            <Send size={16} /> Send
          </button>
        </form>
      </section>
    </div>
  );
}
