import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { UploadCloud, FileText, AlertCircle, Award, CheckCircle, HelpCircle, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const ResumeAnalyzer = () => {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  
  // Custom progress steps for parsing visual loader
  const [loaderStep, setLoaderStep] = useState('');
  const [progressVal, setProgressVal] = useState(0);

  const isPremium = user && user.subscriptionPlan === 'PREMIUM';

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    setResult(null);
    if (selectedFile.type !== 'application/pdf') {
      setError('Only PDF resumes are supported.');
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5MB limit.');
      return;
    }
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setLoading(true);
    
    // Simulate steps in ATS parsing for premium visualization
    setProgressVal(15);
    setLoaderStep('Uploading document file to ATS cloud...');

    const timer1 = setTimeout(() => {
      setProgressVal(45);
      setLoaderStep('Extracting metadata and professional text...');
    }, 700);

    const timer2 = setTimeout(() => {
      setProgressVal(75);
      setLoaderStep('Scanning candidate keywords with LLM analyzer...');
    }, 1500);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      
      setProgressVal(100);
      setLoaderStep('Compiling reports...');

      if (res.data.success) {
        setTimeout(() => {
          setResult(res.data.data);
          setLoading(false);
          confetti({
            particleCount: 80,
            spread: 50,
            origin: { y: 0.8 }
          });
        }, 500);
      }
    } catch (err) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setError(err.response?.data?.message || 'ATS upload failed. Verify database parameters.');
      setLoading(false);
    }
  };

  // Free Tier Block Page
  if (!isPremium) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 text-center pt-8">
        <div className="glass rounded-3xl p-8 border border-slate-200 dark:border-dark-900 shadow-md relative overflow-hidden space-y-6">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 opacity-5">
            <UploadCloud className="h-64 w-64" />
          </div>
          
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400 mx-auto">
            <FileText className="h-8 w-8" />
          </div>
          
          <div className="space-y-2">
            <h2 className="font-outfit text-2xl font-bold text-slate-900 dark:text-white">ATS Resume Analyzer</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
              Our advanced ATS Resume Analyzer matches your experience keywords, computes profile matching scores, and generates career optimizations.
            </p>
          </div>

          <div className="bg-gradient-to-r from-brand-50 to-indigo-50 dark:from-brand-950/20 dark:to-indigo-950/10 rounded-2xl p-6 border border-brand-100 dark:border-brand-900/50 space-y-4 max-w-md mx-auto">
            <p className="text-xs font-bold text-brand-700 dark:text-brand-400 uppercase tracking-widest">
              Premium Exclusive Feature
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Upgrade your membership to unlock unlimited PDF parses, deep diagnostics scorecards, and advanced AI-curated tips.
            </p>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 transition-all"
            >
              Unlock ATS Analyzer
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">ATS Resume Analyzer</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Upload your PDF resume to extract skills, compute standard ATS matching scores, and receive optimization suggestions.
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

      {/* Main Drag-drop zone and results grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Upload Column */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 space-y-6">
            <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-slate-200">1. Select Document</h3>
            
            {/* Input area */}
            <form
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('resume-upload').click()}
              className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-brand-500 bg-brand-50/10'
                  : 'border-slate-300 dark:border-dark-800 hover:border-slate-400 hover:bg-slate-50/50 dark:hover:bg-dark-900/10'
              }`}
            >
              <input
                id="resume-upload"
                type="file"
                className="hidden"
                accept=".pdf"
                onChange={handleChange}
              />
              <UploadCloud className="h-10 w-10 text-slate-400 mb-3" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {file ? file.name : 'Drag & Drop PDF or Click'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">PDF file format (Max 5MB)</p>
            </form>

            {file && !loading && (
              <button
                onClick={handleUpload}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 px-4 text-sm shadow-md transition-all"
              >
                Scan Resume File
              </button>
            )}

            {loading && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 justify-center text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <Spinner size="sm" />
                  Analyzing resume...
                </div>
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-dark-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-300"
                      style={{ width: `${progressVal}%` }}
                    />
                  </div>
                  <p className="text-[10px] font-semibold text-center text-brand-700 dark:text-brand-400">
                    {loaderStep}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2">
          {result ? (
            <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm space-y-6">
              
              {/* Overall Score widget */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-brand-50/10 dark:bg-brand-950/10 rounded-2xl p-6 border border-brand-200/50 dark:border-brand-900/40">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white font-extrabold text-2xl font-outfit shadow-sm">
                    {result.atsScore}%
                  </div>
                  <div>
                    <h4 className="font-outfit text-lg font-bold text-slate-800 dark:text-white">Resume Match Score</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Based on industry standard keyword match indexing.</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">ATS Optimized</span>
                </div>
              </div>

              {/* Extracted Skills badges */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Extracted Keywords & Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {result.extractedSkills && result.extractedSkills.length > 0 ? (
                    result.extractedSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-950/20 dark:text-blue-400 dark:ring-blue-500/20"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">No skills parsed from resume content.</span>
                  )}
                </div>
              </div>

              {/* Improvement Tips */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Actionable Optimization Suggestions
                </h4>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-dark-800 prose prose-sm max-w-none text-slate-700 dark:text-slate-300 text-xs leading-relaxed space-y-2.5">
                  {result.suggestions && result.suggestions.split('\n').map((line, idx) => {
                    if (line.trim().startsWith('*')) {
                      return (
                        <p key={idx} className="pl-3.5 relative before:content-['•'] before:absolute before:left-0 before:text-brand-500 font-medium">
                          {line.replace(/^\*\s*/, '')}
                        </p>
                      );
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>
              </div>

              {/* Navigation help link */}
              <div className="pt-2 text-right">
                <Link
                  to="/history"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400"
                >
                  View Scan Logs History
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

            </div>
          ) : (
            <div className="glass rounded-3xl p-12 border border-slate-200 dark:border-dark-900 text-center flex flex-col items-center justify-center h-full min-h-[300px]">
              <FileText className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Ready for Scan</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                Once a PDF document is selected, the ATS audit diagnostic results will display here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
