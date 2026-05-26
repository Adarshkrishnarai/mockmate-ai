import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { Tv, FileText, ChevronDown, ChevronUp, AlertCircle, ArrowRight, Calendar, Award } from 'lucide-react';

const History = () => {
  const [activeTab, setActiveTab] = useState('interviews');
  const [interviews, setInterviews] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Expanded resume index trace for details
  const [expandedResumeId, setExpandedResumeId] = useState(null);

  useEffect(() => {
    const fetchHistoryData = async () => {
      try {
        setError('');
        // Fetch interviews (page 0, size 50)
        const intRes = await api.get('/interviews/history?page=0&size=50');
        // Fetch resumes
        const resRes = await api.get('/resumes/history');
        
        if (intRes.data.success) {
          setInterviews(intRes.data.data.content || []);
        }
        if (resRes.data.success) {
          setResumes(resRes.data.data || []);
        }
      } catch (err) {
        setError('Failed to retrieve history logs. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistoryData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const toggleResumeExpand = (id) => {
    setExpandedResumeId(expandedResumeId === id ? null : id);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Preparation History</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Review your past AI mock interviews and ATS resume analysis logs.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50">
          <div className="flex gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-sm font-medium text-red-800 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 dark:border-dark-900">
        <button
          onClick={() => setActiveTab('interviews')}
          className={`flex items-center gap-2 px-6 py-3.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'interviews'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Tv className="h-4.5 w-4.5" />
          Mock Interviews ({interviews.length})
        </button>
        <button
          onClick={() => setActiveTab('resumes')}
          className={`flex items-center gap-2 px-6 py-3.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'resumes'
              ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="h-4.5 w-4.5" />
          ATS Resumes ({resumes.length})
        </button>
      </div>

      {/* Interviews Tab content */}
      {activeTab === 'interviews' && (
        <div className="glass rounded-3xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            {interviews.length > 0 ? (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 dark:bg-dark-900/40 dark:text-slate-400 border-b border-slate-100 dark:border-dark-900">
                    <th className="p-4 font-semibold">Category</th>
                    <th className="p-4 font-semibold">Difficulty</th>
                    <th className="p-4 font-semibold">Date Session</th>
                    <th className="p-4 font-semibold text-center">Score</th>
                    <th className="p-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-dark-900">
                  {interviews.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/20 transition-colors">
                      <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{item.category}</td>
                      <td className="p-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.difficulty === 'EASY'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                            : item.difficulty === 'MEDIUM'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                        }`}>
                          {item.difficulty}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="h-4 w-4" />
                        {new Date(item.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </td>
                      <td className="p-4 text-center font-bold text-slate-800 dark:text-slate-200">
                        {item.result ? `${item.result.overallScore}/100` : 'Grading...'}
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          to={`/interview/feedback/${item.id}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                        >
                          Detailed Diagnostics
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-12 text-center text-slate-500 dark:text-slate-400 space-y-4">
                <Tv className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold">No mock interviews completed yet.</p>
                  <p className="text-xs">Take your first interview under the AI Mock Interview tab!</p>
                </div>
                <Link
                  to="/interview/setup"
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 transition-all"
                >
                  Generate Mock Interview
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Resumes Tab content */}
      {activeTab === 'resumes' && (
        <div className="space-y-4">
          {resumes.length > 0 ? (
            <div className="glass rounded-3xl border border-slate-200 dark:border-dark-900 overflow-hidden shadow-sm divide-y divide-slate-100 dark:divide-dark-900">
              {resumes.map((resume) => {
                const isExpanded = expandedResumeId === resume.id;
                // Parse CSV skills to array
                const skillBadges = resume.skills ? resume.skills.split(',').map(s => s.trim()) : [];
                return (
                  <div key={resume.id} className="p-6 transition-all hover:bg-slate-50/20 dark:hover:bg-dark-900/10">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/20 p-3 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-slate-100">{resume.fileName}</h4>
                          <p className="text-xs text-slate-400 mt-1">
                            Uploaded on {new Date(resume.uploadedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {skillBadges.slice(0, 5).map((badge, bIdx) => (
                              <span
                                key={bIdx}
                                className="inline-flex items-center rounded-md bg-slate-50 px-1.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10 dark:bg-dark-900 dark:text-slate-300 dark:ring-dark-800"
                              >
                                {badge}
                              </span>
                            ))}
                            {skillBadges.length > 5 && (
                              <span className="text-[10px] text-slate-400 font-semibold px-1 mt-0.5">
                                +{skillBadges.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-slate-100 dark:border-transparent pt-3 sm:pt-0">
                        <div className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ATS Score</p>
                            <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
                              {resume.atsScore}%
                            </p>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => toggleResumeExpand(resume.id)}
                          className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-dark-900 dark:hover:text-slate-300 transition-all"
                        >
                          {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-6 border-t border-slate-100 dark:border-dark-900 pt-6 space-y-4">
                        {/* Extracted Skills List */}
                        {skillBadges.length > 0 && (
                          <div className="space-y-1.5">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">All Extracted Skills</h5>
                            <div className="flex flex-wrap gap-1.5">
                              {skillBadges.map((badge, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-950/20 dark:text-blue-400 dark:ring-blue-500/20"
                                >
                                  {badge}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Suggestion Markdown box */}
                        {resume.suggestions && (
                          <div className="space-y-2">
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Improvement Suggestions</h5>
                            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-800 prose prose-sm max-w-none dark:prose-invert text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {resume.suggestions.split('\n').map((line, lIdx) => {
                                if (line.trim().startsWith('*')) {
                                  return (
                                    <p key={lIdx} className="pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-brand-500 font-medium">
                                      {line.replace(/^\*\s*/, '')}
                                    </p>
                                  );
                                }
                                return <p key={lIdx}>{line}</p>;
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass p-12 text-center text-slate-500 dark:text-slate-400 space-y-4 rounded-3xl border border-slate-200 dark:border-dark-900">
              <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold">No resumes parsed yet.</p>
                <p className="text-xs">Upload your resume to trace technical score points and suggestions!</p>
              </div>
              <Link
                to="/resume-analyzer"
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 transition-all"
              >
                Scan Resume
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default History;
