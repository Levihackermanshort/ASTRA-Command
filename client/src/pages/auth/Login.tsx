import { useEffect, useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';
import { AlertCircle, ArrowRight, Lock, Mail, Satellite } from 'lucide-react';

export default function Login() {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      window.location.href = '/';
    },
    onError: err => setError(err.message),
  });

  const googleMutation = trpc.auth.googleLogin.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      window.location.href = '/';
    },
    onError: err => setError(err.message),
  });

  useEffect(() => {
    if (isAuthenticated) {
      window.location.href = '/';
    }
  }, [isAuthenticated]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    loginMutation.mutate({ email, password });
  };

  const isBusy = loginMutation.isPending || googleMutation.isPending;

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden flex items-center justify-center px-4 py-8">
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-emerald-500/5" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto">
        <div className="bg-card/80 backdrop-blur-xl border border-cyan-500/30 rounded-lg p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="p-4 bg-cyan-500/20 rounded-lg border border-cyan-500/50 neon-glow">
              <Satellite className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-center neon-text">ASTRA</h1>
              <p className="text-sm text-muted-foreground text-center mt-1">Mission Control Sign In</p>
            </div>
          </div>

          <p className="text-center text-muted-foreground mb-6">
            Access your mission command account.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/60"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <input
                  type="password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/60"
                  placeholder="Password"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-semibold rounded-lg transition-all duration-200 neon-glow disabled:opacity-60"
            >
              Sign in
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setError('');
              googleMutation.mutate();
            }}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white text-slate-950 font-semibold rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-60"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full border border-slate-300 font-bold text-blue-600">G</span>
            Continue with Google
          </button>

          <div className="space-y-2 text-center text-sm mt-6">
            <p className="text-muted-foreground">
              Don't have an account?{' '}
              <button
                onClick={() => navigate('/register')}
                className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
              >
                Create one
              </button>
            </p>
            <p>
              <button
                onClick={() => navigate('/reset-password')}
                className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </p>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Secure local session | ASTRA Auth | TLS-ready
          </p>
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/50 border border-green-500/30 rounded-lg">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400">Auth Gateway Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}
