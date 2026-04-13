import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, LogIn, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { lovable } from '@/integrations/lovable/index';

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConfirmMessage('');
    setLoading(true);

    if (isSignUp) {
      if (!username.trim()) { setError('Username is required'); setLoading(false); return; }
      const { error } = await signUp(email, password, username);
      if (error) setError(error);
      else setConfirmMessage('Account created! Check your email to confirm, then sign in.');
    } else {
      const { error } = await signIn(email, password);
      if (error) setError(error);
      else navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 grid-bg">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Shield className="h-14 w-14 text-primary mx-auto mb-4 animate-float" />
          <h1 className="font-display text-3xl font-bold text-foreground">
            CYBER<span className="text-primary">ARENA</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            {isSignUp ? 'Create your operator account' : 'Access your command center'}
          </p>
        </div>

        <div className="glass-panel p-6">
          {/* Tabs */}
          <div className="flex mb-6 rounded-lg bg-muted/30 p-1">
            <button
              onClick={() => { setIsSignUp(false); setError(''); setConfirmMessage(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-display font-bold tracking-wider transition-all ${!isSignUp ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LogIn className="h-4 w-4 inline mr-2" />SIGN IN
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(''); setConfirmMessage(''); }}
              className={`flex-1 py-2 rounded-md text-sm font-display font-bold tracking-wider transition-all ${isSignUp ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <UserPlus className="h-4 w-4 inline mr-2" />SIGN UP
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="text-xs text-muted-foreground font-mono block mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-primary transition-colors"
                  placeholder="CyberAgent007"
                  required
                />
              </div>
            )}
            <div>
              <label className="text-xs text-muted-foreground font-mono block mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="agent@cyberarena.io"
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground font-mono block mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-muted/30 border border-border rounded-lg px-4 py-3 text-foreground font-mono text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            {confirmMessage && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/10 text-secondary text-sm">
                {confirmMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold tracking-wider hover:shadow-[0_0_20px_hsl(var(--neon-cyan)/0.4)] transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : isSignUp ? 'CREATE ACCOUNT' : 'SIGN IN'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="neon-line w-full" /></div>
            <div className="relative flex justify-center"><span className="bg-card px-3 text-xs text-muted-foreground font-mono">OR</span></div>
          </div>

          <button
            onClick={async () => {
              setError('');
              const { error } = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              if (error) setError(error.message || 'Google sign-in failed');
            }}
            className="w-full py-3 rounded-lg border border-border bg-muted/30 text-foreground font-display text-sm font-bold tracking-wider hover:border-primary/50 hover:bg-muted/50 transition-all flex items-center justify-center gap-3"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            SIGN IN WITH GOOGLE
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          This platform is for cybersecurity awareness and defensive education only.
        </p>
      </div>
    </div>
  );
}
