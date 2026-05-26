import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Spinner from '../components/Spinner';
import { ShieldCheck, Sparkles, AlertCircle, CreditCard, Check, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const Pricing = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Mock Checkout Modal State
  const [showMockModal, setShowMockModal] = useState(false);
  const [mockProgress, setMockProgress] = useState(0);
  const [mockStep, setMockStep] = useState('');

  const isPremium = user && user.subscriptionPlan === 'PREMIUM';

  const handleUpgrade = async () => {
    setError('');
    setLoading(true);

    try {
      // 1. Create order
      const res = await api.post('/payments/order', {});
      if (res.data.success) {
        const { keyId, orderId, amount, currency, isMock } = res.data.data;

        if (isMock) {
          // Trigger Mock Checkout simulation
          setLoading(false);
          startMockPaymentFlow(orderId);
        } else {
          // Dynamically load Razorpay SDK and open checkout options
          loadRazorpayCheckout(keyId, orderId, amount, currency);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate checkout. Please try again.');
      setLoading(false);
    }
  };

  const loadRazorpayCheckout = (keyId, orderId, amount, currency) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'MockMate AI',
        description: 'Upgrade to Premium Membership',
        order_id: orderId,
        handler: async (response) => {
          setLoading(true);
          try {
            const verifyRes = await api.post('/payments/verify', {
              razorpayOrderId: orderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            if (verifyRes.data.success) {
              confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 }
              });
              await refreshUser();
              navigate('/dashboard');
            }
          } catch (err) {
            setError('Payment verification failed. Please contact support.');
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || ''
        },
        theme: {
          color: '#7c3aed'
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    };
    script.onerror = () => {
      setError('Failed to load payment gateways. Check your network.');
      setLoading(false);
    };
    document.body.appendChild(script);
  };

  const startMockPaymentFlow = (orderId) => {
    setShowMockModal(true);
    setMockProgress(10);
    setMockStep('Establishing encrypted channel with gateway...');

    setTimeout(() => {
      setMockProgress(45);
      setMockStep('Authorizing secure test token txn_mock_8819...');
      
      setTimeout(() => {
        setMockProgress(80);
        setMockStep('Syncing premium subscription details in database...');
        
        setTimeout(async () => {
          setMockProgress(100);
          setMockStep('Transaction completed! Confirming...');
          
          try {
            const mockPaymentId = 'pay_mock_' + Math.random().toString(36).substr(2, 9);
            const mockSignature = 'sig_mock_' + Math.random().toString(36).substr(2, 9);
            
            const verifyRes = await api.post('/payments/verify', {
              razorpayOrderId: orderId,
              razorpayPaymentId: mockPaymentId,
              razorpaySignature: mockSignature
            });

            if (verifyRes.data.success) {
              setTimeout(() => {
                setShowMockModal(false);
                confetti({
                  particleCount: 120,
                  spread: 70,
                  origin: { y: 0.6 }
                });
                refreshUser().then(() => {
                  navigate('/dashboard');
                });
              }, 600);
            }
          } catch (err) {
            setError('Mock payment validation failed.');
            setShowMockModal(false);
          }
        }, 800);
      }, 900);
    }, 800);
  };

  const freeFeatures = [
    'Up to 2 Mock Interviews per day',
    'Standard QA categories (Java, HR)',
    'Basic diagnostic summary scorecard',
    'Light/Dark mode theme accessibility'
  ];

  const premiumFeatures = [
    'Unlimited Mock Interviews daily',
    'All QA Categories unlocked (Java, DSA, System Design, ML, HR)',
    'Detailed AI Evaluations (scorecard + question-by-question breakdown)',
    'Full ATS Resume Analyzer (score + extracted skills + suggestion checklist)',
    'Streaks tracker & gamified Leaderboards ranking list',
    'Priority high-speed AI prompt completions'
  ];

  return (
    <div className="space-y-12">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="font-outfit text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
          Pricing Plans Built for Your Success
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
          Upgrade to unlock the complete AI Mock Interview suite, Resume ATS optimization tools, and diagnostic analytics.
        </p>
      </div>

      {error && (
        <div className="max-w-md mx-auto rounded-2xl bg-red-50 p-4 border border-red-200 dark:bg-red-950/20 dark:border-red-900/50">
          <div className="flex gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <span className="text-sm font-medium text-red-800 dark:text-red-400">{error}</span>
          </div>
        </div>
      )}

      {/* Plans comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
        
        {/* Free Plan */}
        <div className="glass flex flex-col justify-between rounded-3xl p-8 border border-slate-200 dark:border-dark-900 relative shadow-sm hover:shadow-md transition-all">
          <div>
            <h3 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white">Free Plan</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Explore core mock category tests and track basic preparation results.
            </p>
            <div className="mt-6 flex items-baseline">
              <span className="text-5xl font-extrabold text-slate-950 dark:text-white">₹0</span>
              <span className="ml-1 text-sm text-slate-400 font-semibold">/ forever</span>
            </div>
            
            <hr className="my-6 border-slate-100 dark:border-dark-900" />
            
            <ul className="space-y-4">
              {freeFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="mt-8 pt-4">
            <button
              disabled
              className="w-full rounded-full py-3.5 px-4 text-sm font-semibold text-center bg-slate-100 dark:bg-dark-900 text-slate-400 cursor-not-allowed transition-all"
            >
              Current Standard Plan
            </button>
          </div>
        </div>

        {/* Premium Plan */}
        <div className="glass flex flex-col justify-between rounded-3xl p-8 border-2 border-brand-500 dark:border-brand-400 relative shadow-lg hover:shadow-xl transition-all">
          <div className="absolute -top-4 right-8 rounded-full bg-gradient-to-r from-brand-600 to-indigo-600 px-4 py-1 text-xs font-bold text-white shadow-sm flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            RECOMMENDED
          </div>
          
          <div>
            <h3 className="text-2xl font-bold font-outfit text-slate-800 dark:text-white flex items-center gap-2">
              Premium Plan
              <span className="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950/40 dark:text-brand-400">PRO</span>
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Complete diagnostic package for thorough preparation.
            </p>
            <div className="mt-6 flex items-baseline">
              <span className="text-5xl font-extrabold text-slate-950 dark:text-white">₹999</span>
              <span className="ml-1 text-sm text-slate-400 font-semibold">/ month</span>
            </div>
            
            <hr className="my-6 border-slate-100 dark:border-dark-900" />
            
            <ul className="space-y-4">
              {premiumFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Check className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="mt-8 pt-4">
            {isPremium ? (
              <button
                disabled
                className="w-full rounded-full py-3.5 px-4 text-sm font-semibold text-center bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 border border-brand-200 dark:border-brand-900 cursor-not-allowed transition-all"
              >
                Premium Activated
              </button>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={loading}
                className="w-full rounded-full py-3.5 px-4 text-sm font-semibold text-center bg-brand-600 hover:bg-brand-700 text-white shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {loading ? (
                  <>
                    <Spinner size="sm" color="white" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Get Premium Now
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mock payment modal */}
      {showMockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="glass w-full max-w-md rounded-3xl border border-slate-200 dark:border-dark-900 p-8 shadow-2xl bg-white dark:bg-dark-950 flex flex-col items-center text-center space-y-6">
            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400 border border-brand-200 dark:border-brand-900">
                <CreditCard className="h-8 w-8 animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="font-outfit text-xl font-bold text-slate-900 dark:text-white">Mock Checkout Gateway</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulating payments for testing. No real money transaction is processed.
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full space-y-2">
              <div className="h-2 w-full bg-slate-100 dark:bg-dark-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-600 rounded-full transition-all duration-300"
                  style={{ width: `${mockProgress}%` }}
                />
              </div>
              <p className="text-xs font-semibold text-brand-700 dark:text-brand-400 tracking-wide">
                {mockStep}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pricing;
