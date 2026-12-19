import React, { useState } from 'react';
import { ArrowLeft, Compass, Lock, Mail, User as UserIcon } from 'lucide-react';
import { loginAccount, registerAccount } from '../services/apiClient';
import type { AuthUser } from '../types/learning';

interface AuthViewProps {
  initialTab?: 'login' | 'signup';
  onAuthenticated: (user: AuthUser) => void;
  onContinueAsGuest: () => void;
  onBackToLanding: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  initialTab = 'login',
  onAuthenticated,
  onContinueAsGuest,
  onBackToLanding,
}) => {
  const [tab, setTab] = useState<'login' | 'signup'>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (tab === 'signup') {
        const res = await registerAccount({ name, email, password });
        onAuthenticated(res.user);
      } else {
        const res = await loginAccount({ email, password });
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen conceptora-hero-bg flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#525066] hover:text-[#1C1B29] hover:bg-white/70 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to CONCEPTORA
        </button>
      </div>

      <main id="main-content" className="mx-auto my-8 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <section className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#E5E2EE] bg-white p-7 sm:p-8">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#5B45E0]">Access Your Study Space</p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1B29] text-balance">
              Learn at your pace, in the way that clicks.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#525066]">
              Sign in to keep a personal study workspace, or launch straight into Guest Mode with zero setup required.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#ECEAF4] space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-[#1C1B29]">Instant Guest Learning Mode</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#525066]">
                Explore all four learning modes, upload study PDFs, and run the adaptive Understanding Loop right away. Sessions save locally in this browser.
              </p>
            </div>
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#5B45E0] bg-[#F4F1FC] px-4 py-3 text-sm font-semibold text-[#3C2AB8] hover:bg-[#EAE4FA] transition-colors whitespace-nowrap"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Continue as Guest
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[#E5E2EE] bg-white p-7 sm:p-8">
          <div className="flex items-center gap-1 rounded-xl bg-[#F4F2F8] p-1" role="tablist" aria-label="Authentication options">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                tab === 'login' ? 'bg-white text-[#1C1B29] shadow-sm' : 'text-[#525066] hover:text-[#1C1B29]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signup'}
              onClick={() => {
                setTab('signup');
                setError('');
              }}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                tab === 'signup' ? 'bg-white text-[#1C1B29] shadow-sm' : 'text-[#525066] hover:text-[#1C1B29]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {tab === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-[#1C1B29]">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76738C]" aria-hidden="true" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maya Lin"
                    className="w-full rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] py-2.5 pl-10 pr-4 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#1C1B29]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76738C]" aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="learner@example.edu"
                  className="w-full rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] py-2.5 pl-10 pr-4 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-[#1C1B29]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#76738C]" aria-hidden="true" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#DCD8EA] bg-[#FCFBF9] py-2.5 pl-10 pr-4 text-sm text-[#1C1B29] placeholder:text-[#8E8BA3] focus:border-[#5B45E0] focus:bg-white"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-sm text-[#9B2226]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#5B45E0] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A35C8] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {submitting ? 'Please wait...' : tab === 'signup' ? 'Create Account & Start' : 'Log In'}
            </button>

            <p className="text-xs leading-relaxed text-[#525066]">
              Local Demo Persistence: Cloud database sync is not connected in this environment. Learning history is saved locally in your browser rather than an external cloud database.
            </p>
          </form>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-[#6B6880]">
        CONCEPTORA — Accessible Adaptive Learning
      </footer>
    </div>
  );
};
