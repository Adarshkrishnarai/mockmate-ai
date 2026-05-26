import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { Timer, AlertCircle, ArrowRight, ArrowLeft, Send, Sparkles } from 'lucide-react';

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // maps questionId -> answer text
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Timer: 180 seconds (3 mins) per question
  const [timeLeft, setTimeLeft] = useState(180);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await api.get(`/interviews/${id}`);
        if (res.data.success) {
          const data = res.data.data;
          setInterview(data);
          setQuestions(data.questions || []);
          
          // Pre-populate answers dictionary
          const initialAnswers = {};
          (data.questions || []).forEach((q) => {
            initialAnswers[q.id] = q.userAnswer || '';
          });
          setAnswers(initialAnswers);
        }
      } catch (err) {
        setError('Failed to load mock interview session.');
      } finally {
        setLoading(false);
      }
    };
    fetchInterview();
  }, [id]);

  // Restart timer when question index changes
  useEffect(() => {
    if (questions.length === 0) return;
    
    setTimeLeft(180);
    clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoAdvance();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [currentIndex, questions]);

  const handleAutoAdvance = () => {
    // Save answer and go to next question (or auto submit if it's the last question)
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      triggerSubmit();
    }
  };

  const handleTextChange = (e) => {
    const qId = questions[currentIndex].id;
    setAnswers({
      ...answers,
      [qId]: e.target.value,
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const triggerSubmit = async () => {
    setError('');
    setSubmitting(true);
    clearInterval(timerRef.current);

    // Format body: array of { questionId, userAnswer }
    const submissions = questions.map((q) => ({
      questionId: q.id,
      userAnswer: answers[q.id] || '',
    }));

    try {
      const res = await api.post(`/interviews/${id}/submit`, submissions);
      if (res.data.success) {
        navigate(`/interview/feedback/${id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit answers for AI scoring. Verify AI service keys.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center space-y-4 pt-12">
        <AlertCircle className="h-12 w-12 text-slate-300 mx-auto" />
        <h3 className="font-outfit text-xl font-bold">No questions compiled</h3>
        <p className="text-sm text-slate-500">There are no questions found in this interview session record.</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Session Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-dark-900 pb-4">
        <div>
          <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 border border-brand-200 dark:border-brand-900">
            Active: {interview?.category} ({interview?.difficulty})
          </span>
          <h2 className="font-outfit text-xl font-bold text-slate-900 dark:text-white mt-2">
            Question {currentIndex + 1} of {questions.length}
          </h2>
        </div>
        
        {/* Countdown Timer */}
        <div className={`flex items-center gap-2 rounded-2xl px-4 py-2 border font-bold text-sm shadow-sm transition-all duration-300 ${
          timeLeft < 30
            ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400 animate-pulse'
            : 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-dark-900 dark:border-dark-800 dark:text-slate-300'
        }`}>
          <Timer className="h-4.5 w-4.5" />
          {formatTime(timeLeft)}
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

      {submitting ? (
        <div className="glass rounded-3xl p-12 border border-slate-200 dark:border-dark-900 text-center flex flex-col items-center justify-center space-y-4 min-h-[300px]">
          <Spinner size="lg" />
          <div className="space-y-1.5 animate-pulse">
            <h4 className="font-outfit text-lg font-bold text-slate-800 dark:text-white flex items-center justify-center gap-1.5">
              <Sparkles className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              AI Grader Running
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              Evaluating syntax accuracy, core terminology matches, and design trade-offs...
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Question panel */}
          <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm space-y-4">
            <h3 className="text-slate-800 dark:text-slate-100 text-lg font-bold leading-relaxed">
              {currentQuestion.questionText}
            </h3>
            
            {/* Textarea answer input */}
            <div className="space-y-1.5">
              <label htmlFor="answer" className="block text-xs font-bold text-slate-400 uppercase tracking-widest">
                Your Answer Response
              </label>
              <textarea
                id="answer"
                rows={8}
                value={answers[currentQuestion.id] || ''}
                onChange={handleTextChange}
                className="block w-full rounded-2xl border border-slate-300 bg-white p-4 text-sm placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-dark-800 dark:bg-dark-950 dark:text-white"
                placeholder="Type your structured answer here. Be as detailed as possible, explaining context, design patterns, and constraints where applicable."
              />
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 rounded-full border border-slate-300 dark:border-dark-800 py-3 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={triggerSubmit}
                className="flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-700 py-3 px-8 text-sm font-semibold text-white shadow-md transition-all"
              >
                Submit Interview
                <Send className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 rounded-full bg-slate-800 hover:bg-slate-900 dark:bg-dark-900 dark:hover:bg-dark-850 py-3 px-6 text-sm font-semibold text-white shadow-md transition-all"
              >
                Next Question
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewSession;
