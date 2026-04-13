import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, LogOut, LogIn, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/learn', label: 'Learn' },
  { to: '/games', label: 'Games' },
  { to: '/dashboard', label: 'Threat Intel' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/profile', label: 'My Progress' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel rounded-none border-x-0 border-t-0">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <Shield className="h-7 w-7 text-primary transition-all group-hover:drop-shadow-[0_0_8px_hsl(var(--neon-cyan))]" />
          <span className="font-display text-lg font-bold tracking-wider text-foreground">
            CYBER<span className="text-primary">ARENA</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                location.pathname === item.to
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <button onClick={handleSignOut} className="ml-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-destructive transition-all">
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            <Link to="/auth" className="ml-2 px-4 py-2 rounded-md text-sm font-display font-bold bg-primary text-primary-foreground hover:shadow-[0_0_15px_hsl(var(--neon-cyan)/0.3)] transition-all">
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden glass-panel border-t border-border animate-fade-in">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={`block px-6 py-3 text-sm font-medium transition-all ${
                location.pathname === item.to
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <button onClick={() => { handleSignOut(); setOpen(false); }} className="block w-full text-left px-6 py-3 text-sm font-medium text-destructive">
              Sign Out
            </button>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)} className="block px-6 py-3 text-sm font-medium text-primary">
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
