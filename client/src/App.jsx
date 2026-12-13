import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  BrainCircuit,
  ClipboardCheck,
  Sparkles,
} from 'lucide-react';
import Lab3D from './components/Lab3D';
import FormulaSheet from './components/FormulaSheet';
import ProfessorWhy from './components/ProfessorWhy';
import Reteach from './components/Reteach';
import ReportCard from './components/ReportCard';
import Passport from './components/Passport';
import LandingPage from './components/LandingPage';

const TABS = [
  { id: 'lab', label: '3D Lab', icon: Box },
  { id: 'formulas', label: 'Formula Sheet', icon: BookOpen },
  { id: 'professor', label: 'Professor Why', icon: Sparkles },
  { id: 'reteach', label: 'Reteach', icon: BrainCircuit },
  { id: 'report', label: 'Report Card', icon: ClipboardCheck },
  { id: 'passport', label: 'Passport', icon: Award },
];

const LS_NAME_KEY = 'calcsense_student_name';
const LS_REPORTS_KEY = 'calcsense_reports';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [activeTopicId, setActiveTopicId] = useState('maxima-minima');
  const [profInitialTopic, setProfInitialTopic] = useState('');

  const [studentName, setStudentName] = useState(() => {
    return localStorage.getItem(LS_NAME_KEY) || 'First-Year Engineer';
  });

  const [reports, setReports] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_REPORTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [selectedReport, setSelectedReport] = useState(() => reports[0] || null);

  useEffect(() => {
    localStorage.setItem(LS_NAME_KEY, studentName);
  }, [studentName]);

  useEffect(() => {
    localStorage.setItem(LS_REPORTS_KEY, JSON.stringify(reports));
  }, [reports]);

  const handleSeeIn3D = (topicId) => {
    setActiveTopicId(topicId);
    setActiveTab('lab');
  };

  const handleAskProfessor = (topicTitle) => {
    setProfInitialTopic(topicTitle);
    setActiveTab('professor');
  };

  const handleReportGenerated = (newReport) => {
    setReports((prev) => [newReport, ...prev]);
    setSelectedReport(newReport);
    setActiveTab('report');
  };

  if (activeTab === 'landing') {
    return (
      <LandingPage
        onNavigate={setActiveTab}
        onOpenTopicIn3D={handleSeeIn3D}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div
          className="brand"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('landing')}
          title="Back to Home"
        >
          <div className="brand-mark">∇f</div>
          <div>
            <div className="brand-name">CalcSense</div>
            <div className="brand-tagline">Understand it. Don't memorise it.</div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Main navigation">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${active ? 'nav-tab-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="main-content">
        {activeTab === 'lab' && (
          <Lab3D
            activeTopicId={activeTopicId}
            onSelectTopic={setActiveTopicId}
            onAskProfessor={handleAskProfessor}
          />
        )}
        {activeTab === 'formulas' && (
          <FormulaSheet
            onSeeIn3D={handleSeeIn3D}
            onAskProfessor={handleAskProfessor}
          />
        )}
        {activeTab === 'professor' && (
          <ProfessorWhy
            initialTopic={profInitialTopic}
            onClearInitialTopic={() => setProfInitialTopic('')}
          />
        )}
        {activeTab === 'reteach' && (
          <Reteach
            onReportGenerated={handleReportGenerated}
            onAskProfessor={handleAskProfessor}
          />
        )}
        {activeTab === 'report' && (
          <ReportCard
            report={selectedReport}
            onRetake={() => setActiveTab('reteach')}
            onSeeIn3D={handleSeeIn3D}
            onAskProfessor={handleAskProfessor}
            onOpenPassport={() => setActiveTab('passport')}
          />
        )}
        {activeTab === 'passport' && (
          <Passport
            studentName={studentName}
            onChangeName={setStudentName}
            reports={reports}
            onSelectReport={(r) => {
              setSelectedReport(r);
              setActiveTab('report');
            }}
            onGoReteach={() => setActiveTab('reteach')}
          />
        )}
      </main>
    </div>
  );
}
