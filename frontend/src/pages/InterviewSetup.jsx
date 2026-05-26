import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import {
  Code,
  Brain,
  MessageSquareCode,
  Laptop,
  Users,
  AlertCircle,
  Play
} from 'lucide-react';

const InterviewSetup = () => {
  const [category, setCategory] = useState('JAVA');
  const [difficulty, setDifficulty] = useState('EASY');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const categories = [
    { id: 'JAVA', name: 'Java Programming', icon: Code, desc: 'Object-oriented programming, JVM memory, garbage collection, concurrency.' },
    { id: 'DSA', name: 'Data Structures & Algorithms', icon: Brain, desc: 'Arrays, LinkedLists, Trees, Graphs, Sorting, dynamic programming.' },
    { id: 'SYSTEM_DESIGN', name: 'System Design', icon: Laptop, desc: 'Load balancing, CDNs, caching, vertical vs horizontal scaling, database sharding.' },
    { id: 'ML', name: 'Machine Learning', icon: MessageSquareCode, desc: 'Supervised vs unsupervised models, overfitting, algorithms, loss functions.' },
    { id: 'HR', name: 'HR & Behavioral', icon: Users, desc: 'Conflict resolution, core leadership principles, situation-task-action-result (STAR).' }
  ];

  const difficulties = [
    { id: 'EASY', name: 'Easy', desc: 'Core fundamentals & syntax.' },
    { id: 'MEDIUM', name: 'Medium', desc: 'Scenario reviews & algorithmic puzzles.' },
    { id: 'HARD', name: 'Hard', desc: 'Architecture constraints & optimizations.' }
  ];

  const handleStart = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/interviews/start', { category, difficulty });
      if (res.data.success) {
        navigate(`/interview/session/${res.data.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start interview. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Start a New Mock Interview</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Select a category and difficulty level. Our AI will compile custom questions.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-800 dark:text-red-400">Mock Session Limit Check</p>
              <p className="text-xs text-red-700 dark:text-red-400/90 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Select Category */}
      <div className="space-y-4">
        <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-slate-200">1. Select Interview Category</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                disabled={loading}
                className={`glass flex items-start gap-4 rounded-3xl p-5 text-left transition-all border ${
                  isSelected
                    ? 'border-brand-500 ring-2 ring-brand-500/20 dark:border-brand-400 bg-brand-50/10'
                    : 'border-slate-200 dark:border-dark-900 hover:border-slate-300 dark:hover:border-dark-800'
                }`}
              >
                <div className={`rounded-xl p-3 shrink-0 ${
                  isSelected
                    ? 'bg-brand-600 text-white dark:bg-brand-500'
                    : 'bg-slate-50 text-slate-500 dark:bg-dark-900/50 dark:text-slate-400'
                }`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">{cat.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Select Difficulty */}
      <div className="space-y-4">
        <h3 className="font-outfit text-lg font-bold text-slate-800 dark:text-slate-200">2. Select Difficulty Level</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {difficulties.map((diff) => {
            const isSelected = difficulty === diff.id;
            return (
              <button
                key={diff.id}
                onClick={() => setDifficulty(diff.id)}
                disabled={loading}
                className={`glass flex flex-col items-center justify-center text-center rounded-3xl p-5 transition-all border ${
                  isSelected
                    ? 'border-brand-500 ring-2 ring-brand-500/20 dark:border-brand-400 bg-brand-50/10'
                    : 'border-slate-200 dark:border-dark-900 hover:border-slate-300 dark:hover:border-dark-800'
                }`}
              >
                <span className={`text-sm font-bold ${
                  isSelected ? 'text-brand-600 dark:text-brand-400' : 'text-slate-800 dark:text-slate-200'
                }`}>
                  {diff.name}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">{diff.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-4">
        <button
          onClick={handleStart}
          disabled={loading}
          className="flex w-full md:w-auto items-center justify-center gap-2 rounded-full bg-brand-600 px-8 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-brand-700 disabled:opacity-50 transition-all"
        >
          {loading ? (
            <>
              <Spinner size="sm" color="white" />
              Compiling AI questions...
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-white" />
              Generate Mock Interview
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default InterviewSetup;
