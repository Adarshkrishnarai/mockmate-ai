import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { Award, Flame, AlertCircle, ChevronDown, ChevronUp, CheckCircle, HelpCircle, ArrowRight, Zap, RefreshCw } from 'lucide-react';

const InterviewFeedback = () => {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Track open question accordions
  const [openQuestionIds, setOpenQuestionIds] = useState({});

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await api.get(`/interviews/${id}`);
        if (res.data.success) {
          setInterview(res.data.data);
          
          // Open the first question by default
          if (res.data.data.questions && res.data.data.questions.length > 0) {
            setOpenQuestionIds({ [res.data.data.questions[0].id]: true });
          }
        }
      } catch (err) {
        setError('Failed to fetch interview scorecard feedback.');
      } finally {
        setLoading(false);
      }
    };
    fetchFeedback();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!interview || !interview.result) {
    return (
      <div className="max-w-md mx-auto text-center space-y-4 pt-12">
        <AlertCircle className="h-12 w-12 text-slate-300 mx-auto" />
        <h3 className="font-outfit text-xl font-bold">Grading in Progress</h3>
        <p className="text-sm text-slate-500">
          This mock session is either not completed or the AI grading is pending.
        </p>
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
        >
          Check History logs
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const result = interview.result;
  const score = result.overallScore;

  // Determine feedback rank
  let rankLabel = 'Novice';
  let rankColor = 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50';
  if (score >= 90) {
    rankLabel = 'Lead Expert';
    rankColor = 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50';
  } else if (score >= 75) {
    rankLabel = 'Strong Candidate';
    rankColor = 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50';
  } else if (score >= 60) {
    rankLabel = 'Needs Practice';
    rankColor = 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50';
  }

  const toggleQuestionAccordion = (qId) => {
    setOpenQuestionIds((prev) => ({
      ...prev,
      [qId]: !prev[qId],
    }));
  };

  const renderBulletList = (text, type) => {
    if (!text) return <p className="text-xs text-slate-400">No data points logged.</p>;
    
    // Split by lines and parse markdown style list items
    const lines = text.split('\n');
    return (
      <ul className="space-y-2.5">
        {lines.map((line, idx) => {
          const cleaned = line.replace(/^-\s*/, '').replace(/^\*\s*/, '').trim();
          if (!cleaned) return null;
          return (
            <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
              {type === 'strength' ? (
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
              )}
              <span className="text-slate-600 dark:text-slate-300 font-medium">{cleaned}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 border border-brand-200 dark:border-brand-900">
            Mock Session Report
          </span>
          <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {interview.category} evaluation
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            to="/interview/setup"
            className="flex items-center gap-2 rounded-full border border-slate-300 dark:border-dark-800 bg-white dark:bg-dark-950 hover:bg-slate-50 dark:hover:bg-dark-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 shadow-sm transition-all"
          >
            <RefreshCw className="h-4.5 w-4.5" />
            Try Another
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50">
          <div className="flex gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-sm font-medium text-red-800 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {/* Overview Block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        
        {/* Score Radial */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 flex flex-col items-center justify-center text-center shadow-sm lg:col-span-1">
          <div className="relative flex items-center justify-center">
            {/* SVG circle stroke */}
            <svg className="h-32 w-32" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                className="stroke-slate-100 dark:stroke-dark-900"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                className="stroke-brand-600 dark:stroke-brand-500"
                strokeWidth="10"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - score / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-outfit text-3xl font-extrabold text-slate-900 dark:text-white">{score}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall Score</span>
            </div>
          </div>
          
          <div className={`mt-4 rounded-full px-3.5 py-1 text-xs font-bold border ${rankColor}`}>
            {rankLabel}
          </div>
        </div>

        {/* Executive summary details */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm md:col-span-2 flex flex-col justify-center space-y-3">
          <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <Zap className="h-5 w-5 text-brand-500 fill-brand-500/20" />
            AI Diagnostic Summary
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {result.summary}
          </p>
          <div className="flex gap-6 pt-2 border-t border-slate-100 dark:border-dark-900/50 text-xs text-slate-400">
            <div>
              <span className="font-semibold text-slate-500">Difficulty: </span>
              {interview.difficulty}
            </div>
            <div>
              <span className="font-semibold text-slate-500">Date Graded: </span>
              {new Date(result.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </div>
          </div>
        </div>

      </div>

      {/* Strengths & Weaknesses Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths card */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm space-y-4">
          <h4 className="font-outfit text-base font-bold text-slate-800 dark:text-slate-200">Key Strengths</h4>
          {renderBulletList(result.strengths, 'strength')}
        </div>
        {/* Weaknesses card */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm space-y-4">
          <h4 className="font-outfit text-base font-bold text-slate-800 dark:text-slate-200">Areas to Improve</h4>
          {renderBulletList(result.weaknesses, 'weakness')}
        </div>
      </div>

      {/* Question by question comparison section */}
      <div className="space-y-4">
        <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-white">Question Diagnostics Breakdown</h3>
        <div className="space-y-4">
          {interview.questions && interview.questions.map((q, idx) => {
            const isOpen = !!openQuestionIds[q.id];
            
            return (
              <div
                key={q.id}
                className="glass rounded-2xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm"
              >
                {/* Header accordion bar */}
                <button
                  onClick={() => toggleQuestionAccordion(q.id)}
                  className="flex w-full items-center justify-between p-5 text-left font-semibold text-slate-800 dark:text-white focus:outline-none"
                >
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-dark-900 font-bold text-xs text-slate-500">
                      Q{idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 pr-4 leading-relaxed line-clamp-1">
                        {q.questionText}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={`h-2 w-2 rounded-full ${
                          q.score >= 80 ? 'bg-emerald-500' : q.score >= 50 ? 'bg-blue-500' : 'bg-rose-500'
                        }`} />
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                          Graded Score: {q.score}/100
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {isOpen ? <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" /> : <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />}
                </button>

                {/* Expanded content */}
                {isOpen && (
                  <div className="px-5 pb-5 pt-0 border-t border-slate-100 dark:border-dark-900/40 mt-1 space-y-6">
                    
                    {/* Answers side-by-side comparison board */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5">
                      
                      {/* User's typed response */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Your Answer Submission
                        </span>
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-800 text-xs leading-relaxed min-h-[100px] text-slate-700 dark:text-slate-300 font-medium">
                          {q.userAnswer ? q.userAnswer : <span className="text-slate-400 italic">No answer submitted.</span>}
                        </div>
                      </div>

                      {/* Reference answer */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          Sample Ideal Answer
                        </span>
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-800 text-xs leading-relaxed min-h-[100px] text-slate-700 dark:text-slate-300 font-medium">
                          {q.sampleAnswer}
                        </div>
                      </div>

                    </div>

                    {/* AI Feedback diagnostics comments */}
                    {q.feedback && (
                      <div className="space-y-1.5 border-t border-slate-100 dark:border-dark-900/45 pt-4">
                        <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-widest">
                          AI Question Review
                        </span>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
                          {q.feedback}
                        </p>
                      </div>
                    )}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default InterviewFeedback;
