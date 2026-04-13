import { Link } from 'react-router-dom';
import { Shield, Gamepad2, BookOpen, BarChart3, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';

function CyberGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: { x: number; y: number; vy: number; char: string; opacity: number }[] = [];
    const chars = '01アイウエオカキクケコ';

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vy: 0.5 + Math.random() * 1.5,
        char: chars[Math.floor(Math.random() * chars.length)],
        opacity: Math.random() * 0.3,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = '14px JetBrains Mono';

      particles.forEach(p => {
        ctx.fillStyle = `hsla(185, 100%, 50%, ${p.opacity})`;
        ctx.fillText(p.char, p.x, p.y);
        p.y += p.vy;
        if (p.y > canvas.height) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

const features = [
  {
    icon: BookOpen,
    title: 'Interactive Lessons',
    desc: 'Master phishing, ransomware, DDoS, social engineering & ethical hacking.',
    color: 'text-primary',
  },
  {
    icon: Gamepad2,
    title: 'Cyber Games',
    desc: 'Test your skills with hands-on threat simulations and challenges.',
    color: 'text-secondary',
  },
  {
    icon: BarChart3,
    title: 'Threat Dashboard',
    desc: 'Monitor real-time global cyber threat intelligence and trends.',
    color: 'text-neon-orange',
  },
  {
    icon: Shield,
    title: 'Track Progress',
    desc: 'Earn badges, climb skill levels, and prove your expertise.',
    color: 'text-neon-purple',
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <CyberGrid />
      <div className="grid-bg absolute inset-0 pointer-events-none" />

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <div className="animate-float mb-6">
          <Shield className="h-20 w-20 text-primary mx-auto drop-shadow-[0_0_20px_hsl(var(--neon-cyan)/0.6)]" />
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-black tracking-tight mb-4">
          <span className="text-foreground">DEFEND.</span>{' '}
          <span className="text-primary cyber-glow-text">DETECT.</span>{' '}
          <span className="text-secondary">DOMINATE.</span>
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground mb-8">
          Learn cybersecurity through interactive games, real-world simulations, and guided lessons.
          Build your defensive skills — the fun way.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold tracking-wider hover:shadow-[0_0_25px_hsl(var(--neon-cyan)/0.4)] transition-all"
          >
            START LEARNING <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            to="/games"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg border border-secondary text-secondary font-display text-sm font-bold tracking-wider hover:bg-secondary/10 transition-all"
          >
            PLAY GAMES <Gamepad2 className="h-4 w-4" />
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg border border-border text-muted-foreground font-display text-sm font-bold tracking-wider hover:border-primary hover:text-primary transition-all"
          >
            THREAT DASHBOARD <BarChart3 className="h-4 w-4" />
          </Link>
        </div>

        {/* Disclaimer */}
        <p className="mt-16 text-xs text-muted-foreground/60 max-w-lg">
          ⚠️ This platform is for cybersecurity awareness and defensive education only. It does not promote illegal hacking.
        </p>
      </section>

      {/* Features */}
      <section className="relative z-10 py-24 px-4">
        <div className="container mx-auto">
          <h2 className="font-display text-3xl font-bold text-center mb-4 text-foreground">
            YOUR CYBER <span className="text-primary">TRAINING GROUND</span>
          </h2>
          <div className="neon-line max-w-xs mx-auto mb-12" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="glass-panel p-6 hover:border-primary/50 transition-all group"
              >
                <f.icon className={`h-10 w-10 ${f.color} mb-4 group-hover:scale-110 transition-transform`} />
                <h3 className="font-display text-lg font-bold mb-2 text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
