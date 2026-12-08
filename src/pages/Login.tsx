import { Info } from 'lucide-react';
import { type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Avatar } from '../components/ui';
import { LogoMark } from '../components/Logo';
import { BRAND } from '../config/brand';
import { useAuth } from '../lib/auth';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (user) return <Navigate to={from} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login();
    navigate(from, { replace: true });
  };

  return (
    <div className="login-bg grid min-h-screen lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
      <div className="relative z-10 flex flex-col border-r border-slate-200/70 bg-white/[0.88] px-6 py-10 backdrop-blur-3xl sm:px-16">
        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-sm">
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-10 w-10 sm:h-11 sm:w-11" />
              <span className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{BRAND.name}</span>
            </div>

            <h1 className="mt-10 text-2xl font-semibold tracking-tight text-ink">Explore the demo</h1>
            <p className="mt-1 text-sm text-slate-600">Step into a fictional insurance agency — no sign-up needed.</p>

            <form onSubmit={submit} className="mt-6">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
                <Avatar name={BRAND.demoUser.name} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{BRAND.demoUser.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {BRAND.demoUser.role} · {BRAND.demoUser.email}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                autoFocus
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
              >
                Continue as demo user
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <Info size={14} className="shrink-0 text-brand-500" />
                No real accounts — this is a portfolio demo.
              </p>
            </form>
          </div>
        </div>
        <p className="text-center text-xs text-slate-500">
          {BRAND.name} is a fictional company · Portfolio demo by {BRAND.author}
        </p>
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <a
          href="https://unsplash.com/photos/9ZC6hkI4mY0"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 right-4 text-[11px] text-white/75 hover:text-white"
        >
          Photo by BoliviaInteligente on Unsplash
        </a>
      </div>
    </div>
  );
}
