import { useProgress } from '@/contexts/ProgressContext';
import { Trophy, Target, Zap, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProfilePage() {
  const { completedModules, badges, totalPoints, gameScores, quizResults } = useProgress();

  const level = totalPoints < 100 ? 'Novice' : totalPoints < 300 ? 'Apprentice' : totalPoints < 600 ? 'Defender' : totalPoints < 1000 ? 'Guardian' : 'Cyber Warrior';
  const nextLevel = totalPoints < 100 ? 100 : totalPoints < 300 ? 300 : totalPoints < 600 ? 600 : totalPoints < 1000 ? 1000 : 2000;
  const progress = Math.min(100, (totalPoints / nextLevel) * 100);

  const performanceData = gameScores.slice(-10).map((gs, i) => ({
    name: `G${i + 1}`,
    score: gs.score,
  }));

  const earnedBadges = badges.filter(b => b.earned);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="h-8 w-8 text-primary" />
          <h1 className="font-display text-3xl font-bold text-foreground">MY <span className="text-primary">PROGRESS</span></h1>
        </div>
        <p className="text-muted-foreground mb-8">Track your cybersecurity learning journey.</p>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-panel p-4 text-center">
            <Zap className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="font-display text-2xl font-black text-foreground">{totalPoints}</p>
            <p className="text-xs text-muted-foreground">Total Points</p>
          </div>
          <div className="glass-panel p-4 text-center">
            <Target className="h-6 w-6 text-secondary mx-auto mb-2" />
            <p className="font-display text-2xl font-black text-foreground">{completedModules.length}/5</p>
            <p className="text-xs text-muted-foreground">Modules Done</p>
          </div>
          <div className="glass-panel p-4 text-center">
            <Trophy className="h-6 w-6 text-neon-orange mx-auto mb-2" />
            <p className="font-display text-2xl font-black text-foreground">{earnedBadges.length}/{badges.length}</p>
            <p className="text-xs text-muted-foreground">Badges Earned</p>
          </div>
          <div className="glass-panel p-4 text-center">
            <BarChart3 className="h-6 w-6 text-neon-purple mx-auto mb-2" />
            <p className="font-display text-2xl font-black text-foreground">{gameScores.length}</p>
            <p className="text-xs text-muted-foreground">Games Played</p>
          </div>
        </div>

        {/* Level Progress */}
        <div className="glass-panel p-5 mb-8">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-foreground">SKILL LEVEL</h3>
              <p className="text-xs text-muted-foreground">{totalPoints}/{nextLevel} XP to next level</p>
            </div>
            <span className="font-display text-lg font-bold text-primary">{level}</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Badges */}
        <div className="glass-panel p-5 mb-8">
          <h3 className="font-display text-sm font-bold text-foreground mb-4">BADGES</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {badges.map(b => (
              <div key={b.id} className={`p-3 rounded-lg border text-center transition-all ${b.earned ? 'border-primary/50 bg-primary/5' : 'border-border opacity-40'}`}>
                <span className="text-3xl">{b.icon}</span>
                <p className="font-display text-xs font-bold text-foreground mt-2">{b.name}</p>
                <p className="text-xs text-muted-foreground">{b.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Chart */}
        {performanceData.length > 0 && (
          <div className="glass-panel p-5">
            <h3 className="font-display text-sm font-bold text-foreground mb-4">GAME PERFORMANCE</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(230, 30%, 18%)" />
                <XAxis dataKey="name" stroke="hsl(220, 20%, 55%)" fontSize={11} />
                <YAxis stroke="hsl(220, 20%, 55%)" fontSize={11} />
                <Tooltip contentStyle={{ background: 'hsl(230, 40%, 8%)', border: '1px solid hsl(230, 30%, 18%)', borderRadius: '8px', color: 'hsl(180, 100%, 95%)' }} />
                <Bar dataKey="score" fill="hsl(185, 100%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Quiz Improvement */}
        {quizResults.length > 0 && (
          <div className="glass-panel p-5 mt-6">
            <h3 className="font-display text-sm font-bold text-foreground mb-4">QUIZ RESULTS</h3>
            <div className="space-y-2">
              {quizResults.slice(-5).map((r, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground capitalize">{r.moduleId}</span>
                  <span className="font-mono text-primary">{r.score}/{r.total}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
