import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Tv,
  FileText,
  TrendingUp,
  Award,
  Zap,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

const Landing = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const features = [
    {
      title: 'AI Mock Interviews',
      description: 'Engage in timer-based mock sessions in Java, DSA, HR, System Design, or ML. Get dynamic, context-specific questions.',
      icon: Tv,
      color: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950/30'
    },
    {
      title: 'ATS Resume Analyzer',
      description: 'Upload your PDF resume to extract key skills, compute matching ATS scores, and receive tailored optimization tips.',
      icon: FileText,
      color: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/30'
    },
    {
      title: 'Performance Analytics',
      description: 'Track your preparation trajectory with deep visual dashboards. Analyze streaks, average scores, and category metrics.',
      icon: TrendingUp,
      color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30'
    },
    {
      title: 'Detailed AI Diagnostics',
      description: 'Receive instant question-by-question evaluations, sample ideal answers, strength diagnostics, and growth checklists.',
      icon: Award,
      color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/30'
    }
  ];

  const faqs = [
    {
      q: 'How does the AI Mock Interview system work?',
      a: 'The platform uses advanced generative models (Gemini or OpenAI APIs) to analyze your selected category and difficulty. It generates realistic technical or behavioral questions, records your responses, and evaluates them against reference answers to compute metrics.'
    },
    {
      q: 'Is the resume analyzer safe for my personal data?',
      a: 'Absolutely. We parse your PDF to extract text strictly for skills compilation and scoring. The files are securely saved, and we do not share your profile details with external job portals.'
    },
    {
      q: 'Can I cancel my premium subscription anytime?',
      a: 'Yes. You can manage and terminate your active subscription from the billing dashboard in a single click. Your access will remain premium until the end of the current billing cycle.'
    },
    {
      q: 'What is the daily mock interview limit on the Free Plan?',
      a: 'The Free Plan includes up to 2 mock interviews per day with basic questions. Upgrading to Premium removes all daily interview restrictions and unlocks resume analyzers.'
    }
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="relative isolate overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72rem]"></div>
      </div>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-20 text-center sm:py-32 lg:px-8">
        <div className="animate-float inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950/30 dark:text-brand-400 mb-6">
          <Zap className="h-4 w-4 fill-brand-600 dark:fill-brand-400" />
          AI-Powered Career Accelerator
        </div>
        <h1 className="font-outfit text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl max-w-3xl mx-auto leading-[1.15]">
          Master Your Next Tech Interview with <span className="bg-gradient-to-r from-brand-600 to-blue-500 bg-clip-text text-transparent">MockMate AI</span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Engage in dynamic, timer-based mock interviews. Upload your resume for automated ATS reviews and optimize your score with actionable feedback.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            to="/signup"
            className="flex items-center gap-1 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-brand-700 transition-all"
          >
            Start Free Mock Interview
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="text-sm font-semibold leading-6 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            Learn pricing <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Why MockMate AI?</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Everything you need to level up and crack top-tier technical interviews.</p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="glass rounded-3xl p-6 border border-slate-200 dark:border-dark-900 shadow-sm hover:shadow-md transition-all">
                <div className={`inline-flex rounded-2xl p-3 ${feat.color} mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tiers Comparison */}
      <section className="mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-8 border-t border-slate-200/50 dark:border-dark-900/50">
        <div className="text-center mb-16">
          <h2 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Compare Plans</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Choose the best fit for your interview preparation roadmap.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <div className="glass rounded-3xl p-8 border border-slate-200 dark:border-dark-900 relative">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Free Plan</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Ideal for exploring core mock category tests.</p>
            <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₹0</span>
              <span className="ml-1 text-sm text-slate-400">/ forever</span>
            </div>
            <ul className="mt-6 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> Limit of 2 interviews per day
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> Basic category questions
              </li>
              <li className="flex items-center gap-2 text-slate-400 dark:text-slate-600 line-through">
                No Resume ATS Analysis
              </li>
              <li className="flex items-center gap-2 text-slate-400 dark:text-slate-600 line-through">
                No Advanced AI Evaluations
              </li>
            </ul>
          </div>

          {/* Premium Tier */}
          <div className="glass rounded-3xl p-8 border-2 border-brand-500 dark:border-brand-400 relative">
            <div className="absolute -top-3 right-6 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold text-white">
              RECOMMENDED
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Premium Plan</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Complete suite for thorough candidate training.</p>
            <div className="mt-6 flex items-baseline">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">₹999</span>
              <span className="ml-1 text-sm text-slate-400">/ month</span>
            </div>
            <ul className="mt-6 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Unlimited Mock Interviews
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Advanced Category Questions
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Detailed Resume ATS Review
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Multi-dimensional score insights
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ accordion */}
      <section className="mx-auto max-w-4xl px-6 py-12 sm:py-16 lg:px-8 border-t border-slate-200/50 dark:border-dark-900/50">
        <div className="text-center mb-12">
          <h2 className="font-outfit text-3xl font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass rounded-2xl border border-slate-200 dark:border-dark-900 overflow-hidden">
              <button
                onClick={() => toggleFaq(idx)}
                className="flex w-full items-center justify-between p-5 text-left font-semibold text-slate-800 dark:text-white focus:outline-none"
              >
                <span className="flex items-center gap-3">
                  <HelpCircle className="h-5 w-5 text-brand-500" />
                  {faq.q}
                </span>
                <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="px-5 pb-5 pt-0 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-dark-900/40 mt-1">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Landing;
